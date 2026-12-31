import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import crypto from 'crypto';
import { db } from '../db/dbFallback.js';
import { getJwtSecret, verifyFirebaseIdToken } from './auth.js';
import { isEmailFlaggedFraud } from './payments.js';
import {
  evaluateOfferState,
  getEffectiveOfferConfig,
  OFFER_MESSAGES
} from '../config/offerConfig.js';
import { escHtml, getAdminEmail, sendEmail } from '../services/emailService.js';

const router = express.Router();

// In-process async mutex for atomic local JSON DB claims (prevents concurrent double-claims in dev/tests)
let localClaimChain = Promise.resolve();
function runWithLocalMutex(fn) {
  const result = localClaimChain.then(fn, fn);
  localClaimChain = result.catch(() => {});
  return result;
}

function isValidDriveLink(link) {
  if (!link || typeof link !== 'string') return false;
  const lower = link.toLowerCase().trim();
  return (
    lower.includes('drive.google.com') ||
    lower.includes('docs.google.com') ||
    lower.includes('drive.usercontent.google.com') ||
    lower.includes('google.com/drive') ||
    lower.includes('g.co/drive') ||
    lower.includes('/file/d/') ||
    lower.includes('open?id=') ||
    lower.includes('uc?id=') ||
    lower.includes('id=')
  );
}

async function getFirebaseAdminFirestore() {
  try {
    const { getApps } = await import('firebase-admin/app');
    if (getApps().length > 0) {
      const { getFirestore } = await import('firebase-admin/firestore');
      return getFirestore();
    }
  } catch {
    // Admin SDK unavailable
  }
  return null;
}

/**
 * Cryptographically verifies Bearer token (Firebase ID token or signed backend JWT).
 * Never trusts client-supplied uid, email, or emailVerified fields.
 */
async function resolveVerifiedUser(req) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  if (!token) return null;

  try {
    const decoded = await verifyFirebaseIdToken(token);
    const uid = decoded.uid || decoded.user_id || decoded.sub;
    const email = String(decoded.email || '').trim().toLowerCase();
    return {
      source: 'firebase',
      uid,
      email,
      emailVerified: Boolean(decoded.email_verified)
    };
  } catch {
    try {
      const decodedJwt = jwt.verify(token, getJwtSecret());
      const uid = String(decodedJwt.id || decodedJwt._id || decodedJwt.uid || '');
      const email = String(decodedJwt.email || '').trim().toLowerCase();
      if (!uid) return null;
      const userRecord = await db.users.findById(uid).catch(() => null);
      if (userRecord && userRecord.tokenVersion !== undefined && decodedJwt.tv !== undefined) {
        if (Number(decodedJwt.tv) !== Number(userRecord.tokenVersion)) return null;
      }
      const emailVerified = Boolean(userRecord ? (userRecord.isActive || userRecord.emailVerified) : false);
      return {
        source: 'jwt',
        uid,
        email: email || String(userRecord?.email || '').trim().toLowerCase(),
        emailVerified
      };
    } catch {
      return null;
    }
  }
}

async function readUserClaimCount(uid, offerId) {
  const adminDb = await getFirebaseAdminFirestore();
  if (adminDb) {
    const snap = await adminDb.collection('users').doc(uid).get();
    const data = snap.exists ? snap.data() || {} : {};
    return Number(data?.offerClaims?.[offerId] || 0);
  }

  const userRecord = await db.users.findById(uid).catch(() => null);
  return Number(userRecord?.offerClaims?.[offerId] || 0);
}

/**
 * GET /api/offers/status
 * Public offer status driven strictly by server time & config (and optional Firestore override).
 * If valid Bearer token is provided, also returns account-specific eligibility.
 */
router.get('/status', async (req, res) => {
  try {
    const config = await getEffectiveOfferConfig();
    const state = evaluateOfferState(config);
    const verifiedUser = await resolveVerifiedUser(req);

    let userStatus = {
      authenticated: false,
      emailVerified: false,
      claimedCount: 0,
      remainingFreeReleases: 0,
      eligible: false,
      reason: 'NOT_SIGNED_IN'
    };

    if (verifiedUser) {
      let claimedCount = 0;
      try {
        claimedCount = await readUserClaimCount(verifiedUser.uid, state.offerId);
      } catch (err) {
        console.warn('[Offer Status] Claim count lookup notice:', err.message);
      }

      const remainingFreeReleases = Math.max(0, state.freeReleasesPerAccount - claimedCount);
      const fraudFlagged = isEmailFlaggedFraud(verifiedUser.email);

      let reason = 'ELIGIBLE';
      let eligible = false;
      if (fraudFlagged) {
        reason = 'ACCOUNT_SUSPENDED';
      } else if (!state.isActive) {
        reason = state.hasEnded ? 'OFFER_ENDED' : 'OFFER_DISABLED';
      } else if (remainingFreeReleases <= 0) {
        reason = 'ALREADY_USED';
      } else if (!verifiedUser.emailVerified) {
        reason = 'EMAIL_NOT_VERIFIED';
      } else {
        eligible = true;
      }

      userStatus = {
        authenticated: true,
        emailVerified: verifiedUser.emailVerified,
        claimedCount,
        remainingFreeReleases,
        eligible,
        reason
      };
    }

    return res.status(200).json({
      ...state,
      bannerText: OFFER_MESSAGES.BANNER_TEXT,
      pricingLabel: OFFER_MESSAGES.PRICING_LABEL,
      userStatus
    });
  } catch (err) {
    console.error('[Offer Status Error]:', err.message);
    return res.status(500).json({
      isActive: false,
      hasEnded: false,
      error: 'OFFER_STATUS_ERROR'
    });
  }
});

/**
 * POST /api/offers/claim-free-release
 * Server-enforced atomic claim for 1 free release during the New Year 2027 window.
 * Never creates a Razorpay order (Razorpay rejects ₹0 orders).
 * Always places release in normal review queue (`status: 'submitted'`).
 */
router.post('/claim-free-release', async (req, res) => {
  try {
    // 1. Strict server-side authentication
    const verifiedUser = await resolveVerifiedUser(req);
    if (!verifiedUser || !verifiedUser.uid) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Please log in to claim your free release.'
      });
    }

    if (isEmailFlaggedFraud(verifiedUser.email)) {
      return res.status(403).json({
        success: false,
        error: 'ACCOUNT_SUSPENDED',
        message: 'Account suspended. Flagged for fraudulent payment activity.'
      });
    }

    // 2. Always read fresh offer config and evaluate strictly using server clock
    const config = await getEffectiveOfferConfig({ bypassCache: true });
    const state = evaluateOfferState(config);

    if (!state.isActive) {
      return res.status(409).json({
        success: false,
        error: state.hasEnded ? 'OFFER_ENDED' : 'OFFER_DISABLED',
        message: OFFER_MESSAGES.OFFER_ENDED_ON_SUBMIT
      });
    }

    // 3. Require verified email address before claiming free release
    if (!verifiedUser.emailVerified) {
      return res.status(403).json({
        success: false,
        error: 'EMAIL_NOT_VERIFIED',
        message: OFFER_MESSAGES.EMAIL_NOT_VERIFIED
      });
    }

    // 4. Validate release submission fields (identical requirements to paid release)
    const body = req.body || {};
    const releaseTitle = String(body.releaseTitle || body.title || '').trim();
    const primaryArtist = String(body.primaryArtist || body.artistName || '').trim();
    const releaseType = ['Single', 'EP', 'Album'].includes(body.releaseType) ? body.releaseType : 'Single';
    const releaseDate = String(body.releaseDate || '').trim();
    const audioUrl = String(body.audioDriveLink || body.audioUrl || '').trim();
    const artworkUrl = String(body.artworkDriveLink || body.artworkUrl || '').trim();

    if (!releaseTitle || !primaryArtist || !releaseDate) {
      return res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: 'Release title, primary artist name, and target release date are required.'
      });
    }
    if (!isValidDriveLink(audioUrl) || !isValidDriveLink(artworkUrl)) {
      return res.status(400).json({
        success: false,
        error: 'INVALID_LINKS',
        message: 'Valid Google Drive sharing links for audio and cover artwork are required.'
      });
    }

    const nowIso = new Date().toISOString();
    const currentYear = String(new Date().getFullYear());
    const cleanTracks = [
      {
        title: releaseTitle,
        version: 'Original',
        audioUrl,
        audioDriveLink: audioUrl,
        duration: 0,
        isrc: String(body.isrc || '').trim() || 'Not assigned',
        featuredArtists: String(body.featuringArtists || '').trim(),
        explicit: Boolean(body.explicitContent || body.explicit)
      }
    ];

    const releasePayload = {
      userId: verifiedUser.uid,
      userEmail: verifiedUser.email,
      title: releaseTitle,
      releaseTitle,
      artistName: primaryArtist,
      primaryArtist,
      releaseType,
      featuringArtists: String(body.featuringArtists || '').trim(),
      genre: String(body.genre || 'Hip Hop').trim(),
      language: String(body.language || 'Hindi').trim(),
      releaseDate,
      digitalReleaseDate: releaseDate,
      explicitContent: Boolean(body.explicitContent || body.explicit),
      copyrightOwner: String(body.copyrightOwner || body.cLine || `${currentYear} ${primaryArtist}`).trim(),
      copyrightYear: currentYear,
      pLine: String(body.pLine || `${currentYear} Adventure Records`).trim(),
      cLine: String(body.cLine || `${currentYear} Adventure Records`).trim(),
      upc: String(body.upc || '').trim() || 'Not assigned',
      artworkUrl,
      artworkDriveLink: artworkUrl,
      audioUrl,
      audioDriveLink: audioUrl,
      googleDriveLink: audioUrl,
      tracks: cleanTracks,
      // Normal review flow — review is NEVER skipped for free releases
      status: 'submitted',
      paymentStatus: 'free_claimed',
      uploadUnlocked: true,
      pricePaid: 0,
      offer: state.offerId,
      offerClaimedAt: nowIso,
      distributionStatus: 'Supported platform delivery will become available after your release is approved and processed.',
      createdAt: nowIso,
      updatedAt: nowIso
    };

    const adminDb = await getFirebaseAdminFirestore();
    const mongoReady = mongoose.connection.readyState === 1;
    let createdRelease = null;

    if (adminDb) {
      // PRIMARY: Atomic Firestore transaction (prevents double-claims across concurrent tabs & serverless instances)
      const userRef = adminDb.collection('users').doc(verifiedUser.uid);
      const releaseRef = adminDb.collection('releases').doc();

      await adminDb.runTransaction(async (tx) => {
        const userSnap = await tx.get(userRef);
        const userData = userSnap.exists ? userSnap.data() || {} : {};
        const claims = userData.offerClaims && typeof userData.offerClaims === 'object' ? userData.offerClaims : {};
        const usedCount = Number(claims[state.offerId] || 0);

        if (usedCount >= state.freeReleasesPerAccount) {
          const dupErr = new Error('ALREADY_USED');
          dupErr.code = 'ALREADY_USED';
          throw dupErr;
        }

        // Re-check clock inside transaction window
        if (!evaluateOfferState(config, Date.now()).isActive) {
          const expErr = new Error('OFFER_ENDED');
          expErr.code = 'OFFER_ENDED';
          throw expErr;
        }

        tx.set(
          userRef,
          {
            offerClaims: { ...claims, [state.offerId]: usedCount + 1 },
            freeReleaseClaimedAt: nowIso,
            updatedAt: nowIso
          },
          { merge: true }
        );
        tx.set(releaseRef, releasePayload);
      });

      createdRelease = { id: releaseRef.id, ...releasePayload };
    } else if (mongoReady) {
      // SECONDARY: Atomic MongoDB conditional update
      const UserModel = mongoose.model('User');
      const ReleaseModel = mongoose.model('Release');
      const fieldPath = `offerClaims.${state.offerId}`;

      const updatedUser = await UserModel.findOneAndUpdate(
        {
          _id: verifiedUser.uid,
          $or: [
            { [fieldPath]: { $exists: false } },
            { [fieldPath]: { $lt: state.freeReleasesPerAccount } }
          ]
        },
        {
          $inc: { [fieldPath]: 1 },
          $set: { freeReleaseClaimedAt: nowIso }
        },
        { new: true }
      );

      if (!updatedUser) {
        return res.status(409).json({
          success: false,
          error: 'ALREADY_USED',
          message: OFFER_MESSAGES.ALREADY_USED
        });
      }

      const saved = await ReleaseModel.create(releasePayload);
      createdRelease = { id: String(saved._id), ...releasePayload };
    } else if (process.env.VERCEL) {
      // Fail CLOSED on stateless serverless without persistent atomic DB
      console.error('[Offer Claim] Blocked: Neither FIREBASE_SERVICE_ACCOUNT nor MONGODB_URI is configured on Vercel.');
      return res.status(503).json({
        success: false,
        error: 'OFFER_STORE_UNAVAILABLE',
        message: 'Free release claims are temporarily unavailable. Please try again shortly or contact support.'
      });
    } else {
      // LOCAL DEV / ISOLATED TEST SUITE: Serialized async mutex guarantees atomicity for concurrent tab tests
      createdRelease = await runWithLocalMutex(async () => {
        let userRecord = await db.users.findById(verifiedUser.uid);
        if (!userRecord && verifiedUser.email) {
          userRecord = await db.users.findOne({ email: verifiedUser.email });
        }
        if (!userRecord) {
          userRecord = await db.users.create({
            id: verifiedUser.uid,
            email: verifiedUser.email,
            role: 'Artist',
            isActive: verifiedUser.emailVerified,
            offerClaims: {}
          });
        }

        const existingClaims =
          userRecord.offerClaims && typeof userRecord.offerClaims === 'object' ? userRecord.offerClaims : {};
        const usedCount = Number(existingClaims[state.offerId] || 0);
        if (usedCount >= state.freeReleasesPerAccount) {
          const dupErr = new Error('ALREADY_USED');
          dupErr.code = 'ALREADY_USED';
          throw dupErr;
        }

        const userKey = userRecord._id || userRecord.id;
        await db.users.findByIdAndUpdate(userKey, {
          offerClaims: { ...existingClaims, [state.offerId]: usedCount + 1 },
          freeReleaseClaimedAt: nowIso
        });

        const savedRelease = await db.releases.create({
          id: `rel_ny_${crypto.randomBytes(6).toString('hex')}`,
          ...releasePayload
        });
        return { ...releasePayload, ...savedRelease, id: savedRelease.id || savedRelease._id };
      });
    }

    // Non-blocking admin notification email
    sendEmail({
      to: getAdminEmail(),
      fromName: 'Adventure Records Curation',
      replyTo: verifiedUser.email || undefined,
      subject: `[New Year 2027 Free Release - Pending Review] ${releaseTitle} - ${primaryArtist}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fff; padding: 24px; border: 1px solid #333;">
          <h2 style="margin-top: 0;">New Year 2027 Free Release Submitted</h2>
          <p><strong>Title:</strong> ${escHtml(releaseTitle)}</p>
          <p><strong>Artist:</strong> ${escHtml(primaryArtist)}</p>
          <p><strong>Type:</strong> ${escHtml(releaseType)} | <strong>Price Paid:</strong> ₹0 (${escHtml(state.offerId)})</p>
          <p><strong>Uploader:</strong> ${escHtml(verifiedUser.email)}</p>
          <p><strong>Status:</strong> submitted (normal content &amp; copyright review required)</p>
          <p><strong>Audio:</strong> ${escHtml(audioUrl)}</p>
          <p><strong>Artwork:</strong> ${escHtml(artworkUrl)}</p>
        </div>
      `
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      release: createdRelease,
      offer: state.offerId,
      pricePaid: 0,
      paymentStatus: 'free_claimed',
      status: 'submitted',
      remainingFreeReleases: 0
    });
  } catch (err) {
    if (err?.code === 'ALREADY_USED') {
      return res.status(409).json({
        success: false,
        error: 'ALREADY_USED',
        message: OFFER_MESSAGES.ALREADY_USED
      });
    }
    if (err?.code === 'OFFER_ENDED') {
      return res.status(409).json({
        success: false,
        error: 'OFFER_ENDED',
        message: OFFER_MESSAGES.OFFER_ENDED_ON_SUBMIT
      });
    }
    console.error('[Offer Claim Error]:', err.message);
    return res.status(500).json({
      success: false,
      error: 'CLAIM_FAILED',
      message: 'Could not submit your free release right now. Please try again.'
    });
  }
});

export default router;

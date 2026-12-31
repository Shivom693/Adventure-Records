import React, { useState, useEffect } from 'react';
import { Music, Image, CheckCircle2, AlertCircle, RefreshCw, Lock, Link2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { auth } from '../firebase';
import { sendEmailVerification } from 'firebase/auth';
import { API_URL } from '../config';
import { useOffer } from '../context/OfferContext';
import { createFirestoreRelease, fetchUserPayments, subscribeUserPayments, isEmailFlaggedFraud } from '../services/dataService';
import UpiPaymentModal from '../components/UpiPaymentModal';

const UploadRelease = () => {
  const { offer, loadingOffer, refreshOffer, openOfferTerms } = useOffer();
  const [verifyMsg, setVerifyMsg] = useState('');
  const [sendingVerify, setSendingVerify] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    artistName: '',
    primaryArtist: '',
    featuringArtists: '',
    releaseType: 'Single',
    genre: 'Hip Hop',
    language: 'Hindi',
    releaseDate: '',
    pLine: `${new Date().getFullYear()} Adventure Records`,
    cLine: `${new Date().getFullYear()} Adventure Records`,
    isrc: '',
    upc: '',
    explicit: false
  });

  const [audioDriveLink, setAudioDriveLink] = useState('');
  const [artworkDriveLink, setArtworkDriveLink] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState('');
  const [success, setSuccess] = useState(false);
  const [createdReleaseId, setCreatedReleaseId] = useState('');
  const [errors, setErrors] = useState({});

  // Payment Verification Lock State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentVerified, setPaymentVerified] = useState(false);

  const getReleasePrice = (type) => {
    if (type === 'EP') return 500;
    if (type === 'Album') return 1000;
    return 100; // Single
  };

  const currentPrice = getReleasePrice(formData.releaseType);

  // Server-decided New Year offer eligibility (never trust device clock alone)
  const offerUserStatus = offer?.userStatus || {};
  const isFreeOfferEligible = Boolean(
    offer?.isActive &&
    offerUserStatus.eligible &&
    offerUserStatus.remainingFreeReleases > 0
  );
  const isFreeOfferNeedsEmailVerify = Boolean(
    offer?.isActive &&
    offerUserStatus.authenticated &&
    offerUserStatus.reason === 'EMAIL_NOT_VERIFIED'
  );
  const isFreeOfferAlreadyUsed = Boolean(
    offer?.isActive &&
    offerUserStatus.authenticated &&
    offerUserStatus.reason === 'ALREADY_USED'
  );
  const isAccountSuspended = Boolean(
    errors.fraud || offerUserStatus.reason === 'ACCOUNT_SUSPENDED'
  );
  const isOfferEnded = Boolean(offer?.hasEnded);
  const isUnlockedForSubmission = !isAccountSuspended && (paymentVerified || isFreeOfferEligible);

  const openPaymentModal = () => {
    if (isAccountSuspended) return;
    setIsPaymentModalOpen(true);
  };

  // Real-time live synchronization with Firebase payments (onSnapshot & auto-check)
  useEffect(() => {
    const authUser = auth?.currentUser;
    const storedUserStr = localStorage.getItem('user');
    let userId = authUser?.uid;
    let userEmail = authUser?.email;
    if (storedUserStr) {
      try {
        const parsed = JSON.parse(storedUserStr);
        userId = userId || parsed.uid || parsed.id || parsed._id;
        userEmail = userEmail || parsed.email;
      } catch (e) {}
    }

    // Bypass payment lock completely for tripathihariom573@gmail.com
    // Hard lock & fraud alert for flagged fake accounts
    if (isEmailFlaggedFraud(userEmail)) {
      setPaymentVerified(false);
      setErrors(prev => ({ ...prev, fraud: 'Account Flagged: Payment submitted under this account was detected as fake. Release uploads are suspended.' }));
      return;
    }

    if (userEmail && userEmail.toLowerCase().trim() === 'tripathihariom573@gmail.com') {
      setPaymentVerified(true);
      return;
    }

    const processPayments = (payments) => {
      // A payment unlocks upload if status === 'SUCCESS' or 'verified'
      if (isEmailFlaggedFraud(userEmail)) {
        setPaymentVerified(false);
        return;
      }

      const verifiedPay = payments.find(p => 
        (p.status === 'SUCCESS' || p.status === 'verified') && 
        p.amount >= currentPrice
      );

      setPaymentVerified(Boolean(verifiedPay));
    };

    if (!userId && !userEmail) {
      setPaymentVerified(false);
      return;
    }

    // 1. Initial Fetch
    fetchUserPayments(userId, userEmail).then(processPayments);

    // 2. Real-Time Live Firestore Listener (onSnapshot)
    const unsubscribe = subscribeUserPayments(userId, userEmail, processPayments);
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [formData.releaseType, currentPrice]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isAccountSuspended) {
      return;
    }

    if (!isUnlockedForSubmission) {
      openPaymentModal();
      return;
    }

    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Release Title is required.';
    if (!formData.artistName.trim() && !formData.primaryArtist.trim()) {
      newErrors.artistName = 'Primary Artist Name is required.';
    }
    if (!formData.releaseDate) newErrors.releaseDate = 'Target Release Date is required.';
    if (!audioDriveLink.trim()) newErrors.audio = 'Google Drive link for audio file is required.';
    if (!artworkDriveLink.trim()) newErrors.artwork = 'Google Drive link for cover artwork is required.';

    // Validate Google Drive links with broad support for all sharing formats
    const isValidDriveLink = (link) => {
      if (!link) return false;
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
    };

    if (audioDriveLink.trim() && !isValidDriveLink(audioDriveLink)) {
      newErrors.audio = 'Please enter a valid Google Drive sharing link (e.g. https://drive.google.com/file/d/...).';
    }
    if (artworkDriveLink.trim() && !isValidDriveLink(artworkDriveLink)) {
      newErrors.artwork = 'Please enter a valid Google Drive sharing link (e.g. https://drive.google.com/file/d/...).';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const authUser = auth?.currentUser;
    const storedUserStr = localStorage.getItem('user');
    let userId = authUser?.uid;
    if (!userId && storedUserStr) {
      try { userId = JSON.parse(storedUserStr).uid || JSON.parse(storedUserStr).id; } catch (e) {}
    }

    if (!userId) {
      setErrors({ form: 'Session expired. Please log in again.' });
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadStage('Uploading cover artwork...');

    try {
      const tempReleaseId = 'rel_' + Date.now();

      // Use Drive links directly without modifying the original URL
      const artworkUrl = artworkDriveLink.trim();
      const audioUrl = audioDriveLink.trim();
      setUploadProgress(50);
      setUploadStage('Saving release details...');
      setUploadProgress(95);

      const primaryArtistName = formData.primaryArtist.trim() || formData.artistName.trim();

      // Path A: Server-enforced Free New Year Offer claim (atomic transaction on server, no Razorpay order)
      if (!paymentVerified && isFreeOfferEligible) {
        let bearerToken = '';
        if (auth?.currentUser) {
          bearerToken = await auth.currentUser.getIdToken(true).catch(() => '');
        }
        if (!bearerToken) {
          bearerToken = localStorage.getItem('token') || '';
        }

        const claimRes = await fetch(`${API_URL}/api/offers/claim-free-release`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {})
          },
          body: JSON.stringify({
            releaseTitle: formData.title.trim(),
            releaseType: formData.releaseType,
            primaryArtist: primaryArtistName,
            artistName: primaryArtistName,
            featuringArtists: formData.featuringArtists.trim(),
            genre: formData.genre,
            language: formData.language,
            releaseDate: formData.releaseDate,
            explicitContent: formData.explicit,
            copyrightOwner: formData.cLine.trim() || `${new Date().getFullYear()} ${primaryArtistName}`,
            pLine: formData.pLine.trim() || `${new Date().getFullYear()} Adventure Records`,
            cLine: formData.cLine.trim() || `${new Date().getFullYear()} Adventure Records`,
            upc: formData.upc.trim() || 'Not assigned',
            isrc: formData.isrc.trim() || 'Not assigned',
            artworkUrl,
            artworkDriveLink: artworkUrl,
            audioUrl,
            audioDriveLink: audioUrl
          })
        });

        const claimData = await claimRes.json().catch(() => ({}));
        setUploadProgress(100);

        if (!claimRes.ok || !claimData?.success) {
          // Refresh offer status immediately (handles window ending or tab double-claim)
          await refreshOffer();
          throw new Error(claimData?.message || 'Could not claim the free release. Regular pricing may apply.');
        }

        await refreshOffer();
        setCreatedReleaseId(claimData.release?.id || tempReleaseId);
        setSuccess(true);
        return;
      }
      
      // Path B: Existing Paid Razorpay Flow (unchanged)
      const releaseResult = await createFirestoreRelease({
        userId,
        releaseTitle: formData.title.trim(),
        releaseType: formData.releaseType,
        primaryArtist: primaryArtistName,
        artistName: primaryArtistName,
        featuringArtists: formData.featuringArtists.trim(),
        genre: formData.genre,
        language: formData.language,
        releaseDate: formData.releaseDate,
        explicitContent: formData.explicit,
        copyrightOwner: formData.cLine.trim() || `${new Date().getFullYear()} ${primaryArtistName}`,
        copyrightYear: new Date().getFullYear().toString(),
        pLine: formData.pLine.trim() || `${new Date().getFullYear()} Adventure Records`,
        cLine: formData.cLine.trim() || `${new Date().getFullYear()} Adventure Records`,
        upc: formData.upc.trim() || 'Not assigned',
        artworkUrl,
        artworkDriveLink: artworkUrl,
        audioUrl,
        audioDriveLink: audioUrl,
        googleDriveLink: audioUrl,
        tracks: [
          {
            title: formData.title.trim(),
            version: 'Original',
            audioUrl,
            audioDriveLink: audioUrl,
            duration: 0,
            isrc: formData.isrc.trim() || 'Not assigned',
            featuredArtists: formData.featuringArtists.trim(),
            explicit: formData.explicit
          }
        ]
      });

      setUploadProgress(100);

      if (releaseResult.success) {
        setCreatedReleaseId(releaseResult.release?.id || tempReleaseId);
        setSuccess(true);
      } else {
        throw new Error(releaseResult.error || 'Failed to save release document.');
      }
    } catch (err) {
      console.error('Upload Release Error:', err);
      setErrors({ form: err.message || 'An error occurred during release ingestion.' });
    } finally {
      setUploading(false);
    }
  };

  const handlePaymentModalSuccess = (payment) => {
    if (payment?.status === 'SUCCESS' || payment?.status === 'verified' || payment?.method === 'RAZORPAY') {
      setPaymentVerified(true);
    }
  };

  const handleSendVerificationEmail = async () => {
    if (!auth?.currentUser) {
      setVerifyMsg('Please log in again to verify your email.');
      return;
    }
    setSendingVerify(true);
    setVerifyMsg('');
    try {
      await sendEmailVerification(auth.currentUser);
      setVerifyMsg('Verification email sent. Click the link in your inbox, then press "Refresh status".');
    } catch (err) {
      setVerifyMsg(err?.message || 'Could not send verification email right now.');
    } finally {
      setSendingVerify(false);
    }
  };

  const handleRefreshVerification = async () => {
    setSendingVerify(true);
    setVerifyMsg('');
    try {
      if (auth?.currentUser) {
        await auth.currentUser.reload();
        await auth.currentUser.getIdToken(true);
      }
      await refreshOffer();
      if (auth?.currentUser?.emailVerified) {
        setVerifyMsg('Email verified. Your free release is ready below.');
      } else {
        setVerifyMsg('Email is not verified yet. Please click the link sent to your inbox first.');
      }
    } catch (err) {
      setVerifyMsg(err?.message || 'Could not refresh status.');
    } finally {
      setSendingVerify(false);
    }
  };

  return (
    <div className="relative pt-20 pb-24 min-h-screen bg-transparent text-[#0a0a0a] dark:text-zinc-100 font-outfit">
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Page Header */}
        <div className="space-y-3 border-b border-black/10 dark:border-white/10 pb-8 text-left">
          <p className="editorial-eyebrow">01 / Artist Distribution Portal</p>
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#0a0a0a] dark:text-white tracking-tight">
            Create New Release
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm">
            Pick your release type, pay once via Razorpay, and add your audio and cover links.
          </p>
        </div>

        {/* Account Suspended / Fraud Alert Banner (shown first, blocks payment modal & uploads) */}
        {isAccountSuspended && (
          <div
            role="alert"
            className="p-6 rounded-none border border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-sm text-[#0a0a0a] dark:text-white">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                  <span>Account suspended</span>
                </div>
                <p className="text-xs text-red-700 dark:text-red-300">
                  {errors.fraud || 'Account suspended. Flagged for fraudulent payment activity. Payments and release uploads are disabled.'}
                </p>
              </div>
              <Link
                to="/contact"
                className="btn-secondary text-xs uppercase tracking-wider shrink-0"
              >
                Contact support
              </Link>
            </div>
          </div>
        )}

        {/* Loading offer eligibility state (prevents flashing red payment lock) */}
        {!isAccountSuspended && !paymentVerified && loadingOffer && (
          <div className="p-4 rounded-none border border-black/15 dark:border-white/15 bg-zinc-50 dark:bg-[#141414] text-xs text-zinc-600 dark:text-zinc-400">
            Checking New Year offer eligibility...
          </div>
        )}

        {/* Free New Year Offer Banner (Eligible Verified Account) */}
        {!isAccountSuspended && !paymentVerified && !loadingOffer && isFreeOfferEligible && (
          <div className="p-6 rounded-none border border-black/25 dark:border-white/25 bg-zinc-100 dark:bg-[#141414] text-[#0a0a0a] dark:text-white">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="editorial-tag">Free (New Year offer)</span>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">₹0 now · regular price ₹{currentPrice}</span>
                </div>
                <p className="text-xs text-zinc-700 dark:text-zinc-300">
                  Your first release is free until 7 January 2027, 23:59:59 IST. Normal content policy and copyright review still apply.{' '}
                  <button
                    type="button"
                    onClick={openOfferTerms}
                    className="underline font-semibold text-[#0a0a0a] dark:text-white cursor-pointer"
                  >
                    Offer terms
                  </button>
                </p>
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider shrink-0">
                Ready to submit
              </span>
            </div>
          </div>
        )}

        {/* Payment Locked / Email Verify Banner (Not yet paid & not eligible for free claim) */}
        {!isAccountSuspended && !isUnlockedForSubmission && !loadingOffer && (
          <div className={`p-6 rounded-none border transition-all ${
            isFreeOfferNeedsEmailVerify
              ? 'bg-zinc-100 dark:bg-[#141414] border-black/30 dark:border-white/30 text-[#0a0a0a] dark:text-white'
              : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
          }`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-sm text-[#0a0a0a] dark:text-white">
                  <Lock className={`w-5 h-5 ${isFreeOfferNeedsEmailVerify ? 'text-[#0a0a0a] dark:text-white' : 'text-red-600 dark:text-red-400'}`} />
                  <span>
                    {isFreeOfferNeedsEmailVerify
                      ? 'Verify your email to unlock your free New Year release'
                      : `Uploads locked until ₹${currentPrice} payment completes`}
                  </span>
                </div>
                <p className="text-xs text-zinc-700 dark:text-zinc-300">
                  {isFreeOfferNeedsEmailVerify
                    ? 'The New Year offer is active (free until 7 January 2027, 23:59:59 IST). Verify your email address to claim your free release, or pay via Razorpay.'
                    : isFreeOfferAlreadyUsed
                      ? 'Your free release has been used. Pay via Razorpay for this release.'
                      : isOfferEnded
                        ? 'The offer has ended. Regular pricing now applies via Razorpay.'
                        : `Pay ₹${currentPrice} for your ${formData.releaseType} via Razorpay. Upload fields open right after confirmation.`}
                </p>
                {verifyMsg && (
                  <p className="text-xs font-medium text-[#0a0a0a] dark:text-white pt-1">
                    {verifyMsg}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {isFreeOfferNeedsEmailVerify && (
                  <>
                    <button
                      type="button"
                      disabled={sendingVerify}
                      onClick={handleSendVerificationEmail}
                      className="btn-primary text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
                    >
                      Send verification email
                    </button>
                    <button
                      type="button"
                      disabled={sendingVerify}
                      onClick={handleRefreshVerification}
                      className="btn-secondary text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
                    >
                      Refresh status
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={openPaymentModal}
                  className={`${isFreeOfferNeedsEmailVerify ? 'btn-secondary' : 'btn-primary'} text-xs uppercase tracking-wider cursor-pointer`}
                >
                  <span>Pay ₹{currentPrice}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. Payment Verified Banner (Approved by Admin) */}
        {!isAccountSuspended && paymentVerified && (
          <div className="p-4 rounded-none bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <span className="font-bold text-[#0a0a0a] dark:text-white text-sm block">Payment confirmed</span>
              <span>You can now add your audio track and cover art links below.</span>
            </div>
          </div>
        )}

        {errors.form && (
          <div className="p-4 rounded-none bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errors.form}</span>
          </div>
        )}

        {success ? (
          <div className="minimal-card rounded-none p-12 text-center space-y-6 max-w-xl mx-auto border-emerald-500/40">
            <div className="w-16 h-16 rounded-none bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">Release submitted</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
              Your release "<span className="text-[#0a0a0a] dark:text-white font-semibold">{formData.title}</span>" is saved and queued for review.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Link to="/dashboard" className="btn-primary text-xs">
                Go to Dashboard
              </Link>
              <button 
                onClick={() => { setSuccess(false); }}
                className="btn-secondary text-xs cursor-pointer"
              >
                Create Another Release
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Section 1: Basic Release Metadata */}
            <div className="minimal-card rounded-none p-8 space-y-6">
              <div className="flex items-center gap-3 border-b border-black/10 dark:border-white/10 pb-3">
                <span className="editorial-step-num text-xl">01</span>
                <h3 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">
                  Release Metadata
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Release Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Midnight Drive"
                    className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/10 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                  />
                  {errors.title && <p className="text-red-600 dark:text-red-400 text-[10px] mt-1">{errors.title}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Primary Artist Name *</label>
                  <input
                    type="text"
                    name="artistName"
                    value={formData.artistName}
                    onChange={handleChange}
                    placeholder="Your primary artist name"
                    className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/10 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                  />
                  {errors.artistName && <p className="text-red-600 dark:text-red-400 text-[10px] mt-1">{errors.artistName}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Featuring Artists</label>
                  <input
                    type="text"
                    name="featuringArtists"
                    value={formData.featuringArtists}
                    onChange={handleChange}
                    placeholder="Featured artist names (optional)"
                    className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/10 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Release Type & Pricing</label>
                  <select
                    name="releaseType"
                    value={formData.releaseType}
                    onChange={handleChange}
                    className="w-full bg-zinc-50 dark:bg-[#111111] border border-black/15 dark:border-white/10 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white focus:outline-none focus:border-black dark:focus:border-white transition-colors font-semibold"
                  >
                    <option value="Single">Single (1 Track) · ₹100</option>
                    <option value="EP">EP (2 to 6 Tracks) · ₹500</option>
                    <option value="Album">Album (7+ Tracks) · ₹1,000</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Primary Genre</label>
                  <select
                    name="genre"
                    value={formData.genre}
                    onChange={handleChange}
                    className="w-full bg-zinc-50 dark:bg-[#111111] border border-black/15 dark:border-white/10 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                  >
                    <option value="Hip Hop">Hip Hop / Rap</option>
                    <option value="Pop">Pop</option>
                    <option value="Electronic">Electronic / EDM</option>
                    <option value="Lo-Fi">Lo-Fi / Chillbeat</option>
                    <option value="Rock">Rock / Alternative</option>
                    <option value="Indian Classical">Indian Classical / Folk</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Language</label>
                  <input
                    type="text"
                    name="language"
                    value={formData.language}
                    onChange={handleChange}
                    placeholder="e.g. Hindi, English, Punjabi"
                    className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/10 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Target Release Date *</label>
                  <input
                    type="date"
                    name="releaseDate"
                    value={formData.releaseDate}
                    onChange={handleChange}
                    className="w-full bg-zinc-50 dark:bg-[#111111] border border-black/15 dark:border-white/10 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                  />
                  {errors.releaseDate && <p className="text-red-600 dark:text-red-400 text-[10px] mt-1">{errors.releaseDate}</p>}
                </div>
              </div>
            </div>

            {/* Section 2: Rights & Identifiers */}
            <div className="minimal-card rounded-none p-8 space-y-6">
              <div className="flex items-center gap-3 border-b border-black/10 dark:border-white/10 pb-3">
                <span className="editorial-step-num text-xl">02</span>
                <h3 className="font-heading font-bold text-lg text-[#0a0a0a] dark:text-white">
                  Copyright &amp; Identifiers
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">℗ Phonographic Copyright Line</label>
                  <input
                    type="text"
                    name="pLine"
                    value={formData.pLine}
                    onChange={handleChange}
                    className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/10 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">© Copyright Line</label>
                  <input
                    type="text"
                    name="cLine"
                    value={formData.cLine}
                    onChange={handleChange}
                    className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/10 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">ISRC Code (Optional)</label>
                  <input
                    type="text"
                    name="isrc"
                    value={formData.isrc}
                    onChange={handleChange}
                    placeholder="Leave blank if not assigned"
                    className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/10 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">UPC / EAN Barcode (Optional)</label>
                  <input
                    type="text"
                    name="upc"
                    value={formData.upc}
                    onChange={handleChange}
                    placeholder="Leave blank if not assigned"
                    className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/10 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Google Drive Links (LOCKED UNTIL PAYMENT VERIFIED) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Audio Drive Link */}
              <div className={`minimal-card rounded-none p-8 space-y-4 relative ${!isUnlockedForSubmission ? 'opacity-80' : ''}`}>
                <div className="flex justify-between items-center">
                  <h3 className="font-heading font-bold text-base text-[#0a0a0a] dark:text-white flex items-center gap-2">
                    <Music className="w-4 h-4 text-[#0a0a0a] dark:text-white" /> Audio File *
                  </h3>
                  {!isUnlockedForSubmission && (
                    <span className="editorial-tag editorial-tag-danger">
                      <Lock className="w-3 h-3" strokeWidth={1.75} /> Locked
                    </span>
                  )}
                </div>
                {/* [TODO: verify] Format mismatch: mentions MP3 here vs WAV/FLAC only elsewhere, and accepts Drive URL */}
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400">Supported formats: WAV, FLAC, MP3 (16-bit / 24-bit 44.1kHz)</p>

                {!isUnlockedForSubmission ? (
                  <button
                    type="button"
                    disabled={isAccountSuspended}
                    onClick={openPaymentModal}
                    className={`w-full border border-dashed border-red-500/40 rounded-none p-8 flex flex-col items-center justify-center text-center bg-red-500/5 transition-colors ${
                      isAccountSuspended ? 'cursor-not-allowed opacity-75' : 'cursor-pointer hover:bg-red-500/10'
                    }`}
                  >
                    <Lock className="w-8 h-8 text-red-600 dark:text-red-400 mb-2" />
                    <span className="text-xs font-bold text-[#0a0a0a] dark:text-white">
                      {isAccountSuspended
                        ? 'Account suspended'
                        : isFreeOfferNeedsEmailVerify
                          ? 'Verify email for free upload'
                          : `Pay ₹${currentPrice} to enable upload`}
                    </span>
                    <span className="text-[10px] text-red-600 dark:text-red-400/80 mt-1">
                      {isAccountSuspended
                        ? 'Release uploads are disabled for this account'
                        : isFreeOfferNeedsEmailVerify
                          ? 'Email verification required for New Year offer'
                          : 'Payment verification required'}
                    </span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                      <Link2 className="w-3 h-3" /> Paste Google Drive sharing link
                    </label>
                    <div className="relative">
                      <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <input
                        type="url"
                        value={audioDriveLink}
                        onChange={(e) => {
                          setAudioDriveLink(e.target.value);
                          if (e.target.value.trim()) {
                            setErrors(prev => ({ ...prev, audio: null }));
                          }
                        }}
                        placeholder="https://drive.google.com/file/d/..."
                        className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/10 rounded-none pl-10 pr-10 py-3.5 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                      {audioDriveLink && (
                        <a 
                          href={audioDriveLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors"
                          title="Open link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                    {audioDriveLink && (
                      <p className="text-emerald-600 dark:text-emerald-400/80 text-[10px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Audio Drive link attached
                      </p>
                    )}
                  </div>
                )}

                {errors.audio && <p className="text-red-600 dark:text-red-400 text-[10px] mt-1">{errors.audio}</p>}
              </div>

              {/* Artwork Drive Link */}
              <div className={`minimal-card rounded-none p-8 space-y-4 relative ${!isUnlockedForSubmission ? 'opacity-80' : ''}`}>
                <div className="flex justify-between items-center">
                  <h3 className="font-heading font-bold text-base text-[#0a0a0a] dark:text-white flex items-center gap-2">
                    <Image className="w-4 h-4 text-[#0a0a0a] dark:text-white" /> Cover Artwork *
                  </h3>
                  {!isUnlockedForSubmission && (
                    <span className="editorial-tag editorial-tag-danger">
                      <Lock className="w-3 h-3" strokeWidth={1.75} /> Locked
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400">Recommended: Square 3000 × 3000 px JPG/PNG file</p>

                {!isUnlockedForSubmission ? (
                  <button
                    type="button"
                    disabled={isAccountSuspended}
                    onClick={openPaymentModal}
                    className={`w-full border border-dashed border-red-500/40 rounded-none p-8 flex flex-col items-center justify-center text-center bg-red-500/5 transition-colors ${
                      isAccountSuspended ? 'cursor-not-allowed opacity-75' : 'cursor-pointer hover:bg-red-500/10'
                    }`}
                  >
                    <Lock className="w-8 h-8 text-red-600 dark:text-red-400 mb-2" />
                    <span className="text-xs font-bold text-[#0a0a0a] dark:text-white">
                      {isAccountSuspended
                        ? 'Account suspended'
                        : isFreeOfferNeedsEmailVerify
                          ? 'Verify email for free upload'
                          : `Pay ₹${currentPrice} to enable upload`}
                    </span>
                    <span className="text-[10px] text-red-600 dark:text-red-400/80 mt-1">
                      {isAccountSuspended
                        ? 'Release uploads are disabled for this account'
                        : isFreeOfferNeedsEmailVerify
                          ? 'Email verification required for New Year offer'
                          : 'Payment verification required'}
                    </span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                      <Link2 className="w-3 h-3" /> Paste Google Drive sharing link
                    </label>
                    <div className="relative">
                      <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <input
                        type="url"
                        value={artworkDriveLink}
                        onChange={(e) => {
                          setArtworkDriveLink(e.target.value);
                          if (e.target.value.trim()) {
                            setErrors(prev => ({ ...prev, artwork: null }));
                          }
                        }}
                        placeholder="https://drive.google.com/file/d/..."
                        className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/10 rounded-none pl-10 pr-10 py-3.5 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                      {artworkDriveLink && (
                        <a 
                          href={artworkDriveLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors"
                          title="Open link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                    {artworkDriveLink && (
                      <p className="text-emerald-600 dark:text-emerald-400/80 text-[10px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Artwork Drive link attached
                      </p>
                    )}
                  </div>
                )}

                {errors.artwork && <p className="text-red-600 dark:text-red-400 text-[10px] mt-1">{errors.artwork}</p>}
              </div>

            </div>

            {/* Real Progress Bar during Firebase Storage upload */}
            {uploading && (
              <div className="minimal-card rounded-none p-6 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#0a0a0a] dark:text-white font-semibold">
                  <span>{uploadStage}</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-black/10 dark:bg-white/10 rounded-none overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }} 
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={uploading || isAccountSuspended}
                className="btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Uploading...
                  </>
                ) : isAccountSuspended ? (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" /> Account suspended
                  </>
                ) : !isUnlockedForSubmission ? (
                  <>
                    <Lock className="w-4 h-4 text-red-600 dark:text-red-400" /> Pay ₹{currentPrice} &amp; enable upload
                  </>
                ) : (
                  <>
                    Submit release
                  </>
                )}
              </button>
            </div>

          </form>
        )}

      </div>

      {/* Razorpay Payment Modal */}
      <UpiPaymentModal
        isOpen={isPaymentModalOpen && !isAccountSuspended}
        onClose={() => setIsPaymentModalOpen(false)}
        paymentType="release"
        targetId={createdReleaseId || 'pending_rel'}
        title={`${formData.releaseType} Release Distribution (${formData.title || 'Untitled'})`}
        amount={currentPrice}
        onSuccess={handlePaymentModalSuccess}
      />

    </div>
  );
};

export default UploadRelease;

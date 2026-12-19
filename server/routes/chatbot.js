import express from 'express';
import { GoogleGenAI } from '@google/genai';
import jwt from 'jsonwebtoken';
import { db } from '../db/dbFallback.js';
import { getJwtSecret, verifyFirebaseIdToken } from './auth.js';
import { CHATBOT_CONFIG, buildSystemPrompt } from '../config/chatbotConfig.js';

const router = express.Router();

// In-memory rate limit stores (per warm serverless container; use Redis/Firestore for strict multi-instance sync)
const windowCounts = new Map(); // key -> number[] timestamps
const dailyUserCounts = new Map(); // key -> { date, count }
const globalDailyState = { date: '', count: 0 };

function getUtcDateKey() {
  return new Date().toISOString().slice(0, 10);
}

function pruneBuckets(now, today) {
  for (const [key, timestamps] of windowCounts.entries()) {
    const valid = timestamps.filter((ts) => now - ts < CHATBOT_CONFIG.RATE_LIMIT_WINDOW_MS);
    if (valid.length === 0) {
      windowCounts.delete(key);
    } else {
      windowCounts.set(key, valid);
    }
  }
  for (const [key, entry] of dailyUserCounts.entries()) {
    if (entry.date !== today) {
      dailyUserCounts.delete(key);
    }
  }
}

setInterval(() => {
  pruneBuckets(Date.now(), getUtcDateKey());
}, 10 * 60 * 1000).unref();

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown_client';
}

function checkAndIncrementRateLimits(rateKey) {
  const now = Date.now();
  const today = getUtcDateKey();

  // Reset global daily counter on UTC day rollover
  if (globalDailyState.date !== today) {
    globalDailyState.date = today;
    globalDailyState.count = 0;
  }

  // Global daily cap (site-wide cost protection)
  if (globalDailyState.count >= CHATBOT_CONFIG.GLOBAL_DAILY_LIMIT) {
    return { allowed: false, code: 'GLOBAL_DAILY_LIMIT', message: CHATBOT_CONFIG.LIMIT_REACHED_MESSAGE };
  }

  // Per-user / per-IP daily cap
  const dailyEntry = dailyUserCounts.get(rateKey);
  if (!dailyEntry || dailyEntry.date !== today) {
    dailyUserCounts.set(rateKey, { date: today, count: 0 });
  }
  const currentDaily = dailyUserCounts.get(rateKey);
  if (currentDaily.count >= CHATBOT_CONFIG.DAILY_USER_LIMIT) {
    return { allowed: false, code: 'USER_DAILY_LIMIT', message: CHATBOT_CONFIG.LIMIT_REACHED_MESSAGE };
  }

  // 10-minute sliding window cap
  const prevTimestamps = (windowCounts.get(rateKey) || []).filter(
    (ts) => now - ts < CHATBOT_CONFIG.RATE_LIMIT_WINDOW_MS
  );
  if (prevTimestamps.length >= CHATBOT_CONFIG.RATE_LIMIT_MAX_PER_WINDOW) {
    return { allowed: false, code: 'WINDOW_RATE_LIMIT', message: CHATBOT_CONFIG.WINDOW_LIMIT_MESSAGE };
  }

  // Increment all three counters atomically
  prevTimestamps.push(now);
  windowCounts.set(rateKey, prevTimestamps);
  currentDaily.count += 1;
  globalDailyState.count += 1;

  return { allowed: true };
}

/**
 * Verifies Firebase App Check token when Firebase Admin is initialized.
 * Enforces rejection with 401 when ENFORCE_APP_CHECK=true.
 */
async function verifyAppCheckIfConfigured(req) {
  const appCheckToken = req.headers['x-firebase-appcheck'];

  let adminInitialized = false;
  try {
    const { getApps } = await import('firebase-admin/app');
    adminInitialized = getApps().length > 0;
  } catch {
    adminInitialized = false;
  }

  if (!adminInitialized) {
    if (CHATBOT_CONFIG.ENFORCE_APP_CHECK) {
      return { ok: false, reason: 'App Check enforcement enabled but Firebase Admin is not initialized.' };
    }
    return { ok: true, skipped: true };
  }

  if (!appCheckToken || typeof appCheckToken !== 'string') {
    if (CHATBOT_CONFIG.ENFORCE_APP_CHECK) {
      return { ok: false, reason: 'Missing App Check token.' };
    }
    return { ok: true, skipped: true };
  }

  try {
    const { getAppCheck } = await import('firebase-admin/app-check');
    await getAppCheck().verifyToken(appCheckToken);
    return { ok: true };
  } catch (err) {
    console.warn('[Chatbot App Check] Token verification failed:', err.message);
    if (CHATBOT_CONFIG.ENFORCE_APP_CHECK) {
      return { ok: false, reason: 'Invalid App Check token.' };
    }
    return { ok: true, invalidLogged: true };
  }
}

/**
 * Formats and deduplicates conversation history so the current user message is never sent twice.
 */
function buildContents(history, currentMessage) {
  const safeHistory = Array.isArray(history)
    ? history
        .filter((item) => item && typeof item === 'object' && !item.isError)
        .map((item) => ({
          role: item.role === 'assistant' || item.role === 'model' ? 'model' : 'user',
          text: String(item.content ?? item.text ?? '').trim().slice(0, CHATBOT_CONFIG.MAX_MESSAGE_LENGTH * 2),
        }))
        .filter((item) => item.text.length > 0)
    : [];

  // Remove trailing duplicate user turn if frontend included current message in history
  if (
    safeHistory.length > 0 &&
    safeHistory[safeHistory.length - 1].role === 'user' &&
    safeHistory[safeHistory.length - 1].text === currentMessage
  ) {
    safeHistory.pop();
  }

  // Keep only the last MAX_HISTORY_MESSAGES turns
  const trimmedHistory = safeHistory.slice(-CHATBOT_CONFIG.MAX_HISTORY_MESSAGES);

  // Gemini expects conversation contents to begin with a 'user' turn
  while (trimmedHistory.length > 0 && trimmedHistory[0].role === 'model') {
    trimmedHistory.shift();
  }

  const contents = trimmedHistory.map((item) => ({
    role: item.role,
    parts: [{ text: item.text }],
  }));

  contents.push({
    role: 'user',
    parts: [{ text: currentMessage }],
  });

  return contents;
}

/**
 * Extracts clean deduplicated web sources from Gemini Search Grounding metadata.
 */
function extractGroundingSources(geminiResponse) {
  if (!CHATBOT_CONFIG.ENABLE_SEARCH_GROUNDING) return [];
  const chunks = geminiResponse?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];

  const seen = new Set();
  const sources = [];
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (!uri || typeof uri !== 'string' || !/^https?:\/\//i.test(uri)) continue;
    if (seen.has(uri)) continue;
    seen.add(uri);
    sources.push({
      title: typeof title === 'string' && title.trim() ? title.trim() : uri,
      uri,
    });
    if (sources.length >= 5) break;
  }
  return sources;
}

/**
 * Calls Gemini with timeout and fallback model.
 */
async function callGemini({ apiKey, contents, systemInstruction }) {
  const ai = new GoogleGenAI({ apiKey });
  const tools = CHATBOT_CONFIG.ENABLE_SEARCH_GROUNDING ? [{ googleSearch: {} }] : undefined;

  const requestConfig = {
    systemInstruction,
    maxOutputTokens: CHATBOT_CONFIG.MAX_OUTPUT_TOKENS,
    temperature: CHATBOT_CONFIG.TEMPERATURE,
    safetySettings: CHATBOT_CONFIG.SAFETY_SETTINGS,
    ...(tools ? { tools } : {}),
  };

  const withTimeout = (promise) =>
    Promise.race([
      promise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Gemini request timed out')), CHATBOT_CONFIG.REQUEST_TIMEOUT_MS)
      ),
    ]);

  try {
    return await withTimeout(
      ai.models.generateContent({
        model: CHATBOT_CONFIG.PRIMARY_MODEL,
        contents,
        config: requestConfig,
      })
    );
  } catch (primaryErr) {
    console.warn(`[Chatbot] Primary model (${CHATBOT_CONFIG.PRIMARY_MODEL}) failed:`, primaryErr.message);
    if (!CHATBOT_CONFIG.FALLBACK_MODEL || CHATBOT_CONFIG.FALLBACK_MODEL === CHATBOT_CONFIG.PRIMARY_MODEL) {
      throw primaryErr;
    }
    return await withTimeout(
      ai.models.generateContent({
        model: CHATBOT_CONFIG.FALLBACK_MODEL,
        contents,
        config: requestConfig,
      })
    );
  }
}

router.post('/query', async (req, res) => {
  // 1. Verify Firebase App Check if enforced
  const appCheckResult = await verifyAppCheckIfConfigured(req);
  if (!appCheckResult.ok) {
    return res.status(401).json({
      error: 'APP_CHECK_FAILED',
      message: CHATBOT_CONFIG.GENERIC_ERROR_MESSAGE,
      contactUrl: '/contact',
    });
  }

  // 2. Validate Message Input
  const rawMessage = req.body?.message;
  const history = req.body?.history;

  if (!rawMessage || typeof rawMessage !== 'string' || !rawMessage.trim()) {
    return res.status(400).json({
      error: 'INVALID_INPUT',
      message: CHATBOT_CONFIG.INVALID_INPUT_MESSAGE,
    });
  }

  const trimmedMessage = rawMessage.trim();
  if (trimmedMessage.length > CHATBOT_CONFIG.MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: 'MESSAGE_TOO_LONG',
      message: CHATBOT_CONFIG.MESSAGE_TOO_LONG_MESSAGE,
    });
  }

  // 3. Authenticate Firebase ID Token / JWT if provided (for per-user limit & optional release context)
  let authUser = null;
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (token) {
    try {
      const decodedFirebase = await verifyFirebaseIdToken(token);
      authUser = {
        uid: decodedFirebase.uid || decodedFirebase.user_id || decodedFirebase.sub,
        email: decodedFirebase.email || '',
      };
    } catch {
      try {
        const decodedJwt = jwt.verify(token, getJwtSecret());
        authUser = {
          uid: decodedJwt.id || decodedJwt._id || decodedJwt.uid,
          email: decodedJwt.email || '',
        };
      } catch (err) {
        console.log('[Chatbot Auth Note]:', err.message);
      }
    }
  }

  // 4. Rate Limiting (10-min window, per-user daily limit, global daily limit)
  const clientIp = getClientIp(req);
  const rateKey = authUser?.uid ? `uid:${authUser.uid}` : `ip:${clientIp}`;
  const limitCheck = checkAndIncrementRateLimits(rateKey);
  if (!limitCheck.allowed) {
    return res.status(429).json({
      error: limitCheck.code,
      message: limitCheck.message,
      contactUrl: '/contact',
    });
  }

  // 5. Optional authenticated user context (never expose secrets or other users' records)
  let userContext = '';
  if (authUser?.uid) {
    try {
      const userReleases = await db.releases.find({ userId: authUser.uid });
      const userTickets = await db.tickets.find({ userId: authUser.uid });
      userContext = `AUTHENTICATED USER CONTEXT (sirf is user ke liye):
- Releases count: ${userReleases.length}
- Releases: ${
        userReleases.length > 0
          ? JSON.stringify(
              userReleases.map((r) => ({
                title: r.title || r.releaseTitle || 'Untitled',
                status: r.status || 'Pending',
                upc: r.upc || 'Not assigned',
              }))
            )
          : 'No releases uploaded yet'
      }
- Open support tickets count: ${userTickets.length}`;
    } catch (err) {
      console.warn('[Chatbot User Context Error]:', err.message);
    }
  }

  // 6. Verify Gemini API Key exists strictly on server
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey || !geminiApiKey.trim() || geminiApiKey.startsWith('your_')) {
    console.error('[Chatbot Config Error] GEMINI_API_KEY is missing or placeholder on server.');
    return res.status(503).json({
      error: 'AI_UNAVAILABLE',
      message: CHATBOT_CONFIG.GENERIC_ERROR_MESSAGE,
      contactUrl: '/contact',
    });
  }

  // 7. Build system prompt & contents and invoke Gemini
  try {
    const systemInstruction = buildSystemPrompt({
      enableSearchGrounding: CHATBOT_CONFIG.ENABLE_SEARCH_GROUNDING,
      userContext,
    });
    const contents = buildContents(history, trimmedMessage);

    const geminiResponse = await callGemini({
      apiKey: geminiApiKey.trim(),
      contents,
      systemInstruction,
    });

    const candidate = geminiResponse?.candidates?.[0];
    const replyText = (
      geminiResponse?.text ||
      candidate?.content?.parts?.map((p) => p?.text || '').join('') ||
      ''
    ).trim();

    if (!replyText) {
      const blockReason = candidate?.finishReason || geminiResponse?.promptFeedback?.blockReason;
      if (blockReason === 'SAFETY' || blockReason === 'BLOCKLIST' || blockReason === 'PROHIBITED_CONTENT') {
        return res.status(200).json({
          reply: CHATBOT_CONFIG.SAFETY_REFUSAL_MESSAGE,
          sources: [],
        });
      }
      throw new Error(`Empty text returned from Gemini API (reason: ${blockReason || 'unknown'}).`);
    }

    const sources = extractGroundingSources(geminiResponse);
    return res.status(200).json({ reply: replyText, sources });
  } catch (error) {
    console.error('[Chatbot Gemini Error]:', {
      name: error?.name,
      status: error?.status,
      model: CHATBOT_CONFIG.PRIMARY_MODEL,
      message: error?.message || String(error),
    });
    return res.status(502).json({
      error: 'AI_UNAVAILABLE',
      message: CHATBOT_CONFIG.GENERIC_ERROR_MESSAGE,
      contactUrl: '/contact',
    });
  }
});

export default router;

import express from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db/dbFallback.js';
import { getJwtSecret, verifyFirebaseIdToken } from './auth.js';
import { CHATBOT_CONFIG, buildSystemPrompt, getThinkingLevel } from '../config/chatbotConfig.js';
import { getEffectiveOfferConfig, buildOfferChatbotFact } from '../config/offerConfig.js';
import { checkAndConsumeChatbotLimit } from '../services/rateLimitStore.js';

const router = express.Router();

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown_client';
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
    console.warn('[Chatbot App Check] Verification failed:', err.message);
    if (CHATBOT_CONFIG.ENFORCE_APP_CHECK) {
      return { ok: false, reason: 'Invalid App Check token.' };
    }
    return { ok: true, invalidLogged: true };
  }
}

/**
 * Formats conversation history for Gemini Interactions API (`user_input` / `model_output`).
 * Stateless multi-turn: always starts and ends with `user_input`, never duplicates current turn.
 */
function buildInteractionsInput(history, currentMessage) {
  const safeHistory = Array.isArray(history)
    ? history
        .filter((item) => item && typeof item === 'object' && !item.isError)
        .map((item) => ({
          type: item.role === 'assistant' || item.role === 'model' ? 'model_output' : 'user_input',
          text: String(item.content ?? item.text ?? '').trim().slice(0, CHATBOT_CONFIG.MAX_MESSAGE_LENGTH * 2)
        }))
        .filter((item) => item.text.length > 0)
    : [];

  if (
    safeHistory.length > 0 &&
    safeHistory[safeHistory.length - 1].type === 'user_input' &&
    safeHistory[safeHistory.length - 1].text === currentMessage
  ) {
    safeHistory.pop();
  }

  const trimmed = safeHistory.slice(-CHATBOT_CONFIG.MAX_HISTORY_MESSAGES);
  while (trimmed.length > 0 && trimmed[0].type === 'model_output') {
    trimmed.shift();
  }

  const turns = trimmed.map((item) => ({
    type: item.type,
    content: [{ type: 'text', text: item.text }]
  }));

  turns.push({
    type: 'user_input',
    content: [{ type: 'text', text: currentMessage }]
  });

  return turns;
}

/**
 * Extracts visible text reply from Gemini Interactions API response (`steps` timeline).
 * Skips `thought` steps and handles legacy `outputs` fallback gracefully.
 */
function extractInteractionReply(data) {
  if (!data || typeof data !== 'object') return '';

  const steps = Array.isArray(data.steps) ? data.steps : [];
  const stepText = steps
    .filter((step) => step && step.type === 'model_output' && Array.isArray(step.content))
    .flatMap((step) => step.content)
    .filter((part) => part && part.type === 'text' && typeof part.text === 'string')
    .map((part) => part.text)
    .join('');

  if (stepText.trim()) return stepText.trim();

  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }

  const outputs = Array.isArray(data.outputs) ? data.outputs : [];
  const legacyText = outputs
    .filter((out) => out && out.type === 'text' && typeof out.text === 'string')
    .map((out) => out.text)
    .join('');

  return legacyText.trim();
}

function sanitizeErrorMessage(msg, apiKey) {
  let clean = String(msg || '');
  if (apiKey) {
    clean = clean.split(apiKey).join('[REDACTED]');
  }
  clean = clean
    .replace(/AIza[0-9A-Za-z_-]{16,}/g, '[REDACTED]')
    .replace(/AQ\.[0-9A-Za-z_-]{16,}/g, '[REDACTED]');
  return clean.slice(0, 300);
}

function isSafetyOrBlockedError(status, errObj) {
  const errCode = String(errObj?.status || errObj?.code || '').toUpperCase();
  const msg = String(errObj?.message || '').toLowerCase();
  return (
    status === 400 &&
    (errCode.includes('SAFETY') || msg.includes('safety') || msg.includes('blocked') || msg.includes('prohibited'))
  );
}

router.post('/query', async (req, res) => {
  // 1. Optional/Enforced Firebase App Check verification
  const appCheckResult = await verifyAppCheckIfConfigured(req);
  if (!appCheckResult.ok) {
    return res.status(401).json({
      error: 'APP_CHECK_FAILED',
      message: CHATBOT_CONFIG.GENERIC_ERROR_MESSAGE,
      contactUrl: '/contact'
    });
  }

  // 2. Validate Message Input
  const rawMessage = req.body?.message;
  const history = req.body?.history;

  if (!rawMessage || typeof rawMessage !== 'string' || !rawMessage.trim()) {
    return res.status(400).json({
      error: 'INVALID_INPUT',
      message: CHATBOT_CONFIG.INVALID_INPUT_MESSAGE
    });
  }

  const trimmedMessage = rawMessage.trim();
  if (trimmedMessage.length > CHATBOT_CONFIG.MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: 'MESSAGE_TOO_LONG',
      message: CHATBOT_CONFIG.MESSAGE_TOO_LONG_MESSAGE
    });
  }

  // 3. Authenticate Firebase ID Token / JWT if provided (for per-user limit & own release context)
  let authUser = null;
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (token) {
    try {
      const decodedFirebase = await verifyFirebaseIdToken(token);
      authUser = {
        uid: decodedFirebase.uid || decodedFirebase.user_id || decodedFirebase.sub,
        email: decodedFirebase.email || ''
      };
    } catch {
      try {
        const decodedJwt = jwt.verify(token, getJwtSecret());
        authUser = {
          uid: decodedJwt.id || decodedJwt._id || decodedJwt.uid,
          email: decodedJwt.email || ''
        };
      } catch {
        // Ignore unverified / forged tokens
      }
    }
  }

  // 4. Rate Limiting (persistent Upstash Redis / Firestore when configured; memory fallback locally)
  const clientIp = getClientIp(req);
  const rateKey = authUser?.uid ? `uid:${authUser.uid}` : `ip:${clientIp}`;
  const limitCheck = await checkAndConsumeChatbotLimit({
    rateKey,
    windowMs: CHATBOT_CONFIG.RATE_LIMIT_WINDOW_MS,
    windowMax: CHATBOT_CONFIG.RATE_LIMIT_MAX_PER_WINDOW,
    dailyUserMax: CHATBOT_CONFIG.DAILY_USER_LIMIT,
    globalDailyMax: CHATBOT_CONFIG.GLOBAL_DAILY_LIMIT
  });

  if (!limitCheck.allowed) {
    return res.status(429).json({
      error: limitCheck.code,
      message: CHATBOT_CONFIG.BUSY_LIMIT_MESSAGE,
      contactUrl: '/contact'
    });
  }

  // 5. Optional authenticated user context (only for verified user)
  let userContext = '';
  if (authUser?.uid) {
    try {
      const userReleases = await db.releases.find({ userId: authUser.uid });
      const userTickets = await db.tickets.find({ userId: authUser.uid });
      userContext = `AUTHENTICATED USER CONTEXT (only for this signed-in user):
- Releases count: ${userReleases.length}
- Releases: ${
        userReleases.length > 0
          ? JSON.stringify(
              userReleases.map((r) => ({
                title: r.title || r.releaseTitle || 'Untitled',
                status: r.status || 'Pending',
                upc: r.upc || 'Not assigned'
              }))
            )
          : 'No releases uploaded yet'
      }
- Open support tickets count: ${userTickets.length}`;
    } catch (err) {
      console.warn('[Chatbot User Context Error]:', err.message);
    }
  }

  // 6. Verify GEMINI_API_KEY exists strictly on server (never in frontend or GitHub)
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey.startsWith('your_')) {
    console.error('[Chatbot Config Error] GEMINI_API_KEY is missing or placeholder on server.');
    return res.status(503).json({
      error: 'AI_UNAVAILABLE',
      message: CHATBOT_CONFIG.GENERIC_ERROR_MESSAGE,
      contactUrl: '/contact'
    });
  }

  // 7. Call Google Gemini Interactions API (/v1beta/interactions)
  const model = (process.env.GEMINI_MODEL || CHATBOT_CONFIG.MODEL).trim();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CHATBOT_CONFIG.REQUEST_TIMEOUT_MS);

  try {
    const offerConfig = await getEffectiveOfferConfig();
    const offerFact = buildOfferChatbotFact(offerConfig);

    const payload = {
      model,
      system_instruction: buildSystemPrompt({ userContext, offerFact }),
      generation_config: {
        max_output_tokens: CHATBOT_CONFIG.MAX_OUTPUT_TOKENS,
        thinking_level: getThinkingLevel(model)
      },
      input: buildInteractionsInput(history, trimmedMessage)
    };

    const response = await fetch(CHATBOT_CONFIG.INTERACTIONS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      signal: controller.signal,
      body: JSON.stringify(payload)
    });

    clearTimeout(timeoutId);

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const errObj = Array.isArray(data) ? data[0]?.error : data?.error;
      const apiErrStatus = errObj?.status || null;
      const apiErrMsg = sanitizeErrorMessage(errObj?.message || `HTTP ${response.status}`, apiKey);

      // Log status/code/redacted message only — never log API key, headers, or user prompts
      console.error(
        `[Chatbot Gemini Error] status=${response.status} code=${apiErrStatus || 'none'} model=${model} message=${apiErrMsg}`
      );

      if (response.status === 429 || apiErrStatus === 'RESOURCE_EXHAUSTED') {
        return res.status(429).json({
          error: 'QUOTA_EXCEEDED',
          message: CHATBOT_CONFIG.BUSY_LIMIT_MESSAGE,
          contactUrl: '/contact'
        });
      }

      if (isSafetyOrBlockedError(response.status, errObj)) {
        return res.status(200).json({
          reply: CHATBOT_CONFIG.SAFETY_REFUSAL_MESSAGE,
          sources: []
        });
      }

      return res.status(502).json({
        error: 'AI_UNAVAILABLE',
        message: CHATBOT_CONFIG.GENERIC_ERROR_MESSAGE,
        contactUrl: '/contact'
      });
    }

    const replyText = extractInteractionReply(data);
    if (!replyText) {
      const statusStr = String(data?.status || '').toLowerCase();
      if (statusStr === 'failed' || statusStr === 'blocked') {
        return res.status(200).json({
          reply: CHATBOT_CONFIG.SAFETY_REFUSAL_MESSAGE,
          sources: []
        });
      }
      console.error(`[Chatbot Gemini Error] empty_reply model=${model} status=${data?.status || 'unknown'}`);
      return res.status(502).json({
        error: 'AI_EMPTY_RESPONSE',
        message: CHATBOT_CONFIG.GENERIC_ERROR_MESSAGE,
        contactUrl: '/contact'
      });
    }

    return res.status(200).json({ reply: replyText, sources: [] });
  } catch (error) {
    clearTimeout(timeoutId);
    const isTimeout = error?.name === 'AbortError';
    console.error(
      `[Chatbot Gemini Error] status=${isTimeout ? 'timeout' : 'network'} model=${model} message=${sanitizeErrorMessage(error?.message || error, apiKey)}`
    );
    return res.status(502).json({
      error: isTimeout ? 'AI_TIMEOUT' : 'AI_UNAVAILABLE',
      message: CHATBOT_CONFIG.GENERIC_ERROR_MESSAGE,
      contactUrl: '/contact'
    });
  }
});

export default router;

import { API_URL } from '../config';
import { auth, getAppCheckToken } from '../firebase';
import { AI_CONFIG, CHATBOT_STRINGS } from '../config/aiConfig';

/**
 * Dev-only debug flag enabled strictly via URL query `?chatdebug=1`.
 * Off by default in production. Never logs API keys, auth tokens, or full prompts.
 */
function isChatDebugEnabled() {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('chatdebug') === '1';
  } catch {
    return false;
  }
}

// Client-side soft rate limit storage (UX ONLY — real protection is enforced on Vercel backend).
const SOFT_LIMIT_STORAGE_KEY = 'ar_chatbot_soft_limit_ts';
let memoryTimestamps = [];

function readSoftLimitTimestamps() {
  const now = Date.now();
  const windowMs = AI_CONFIG.SOFT_RATE_LIMIT_WINDOW_MS;

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(SOFT_LIMIT_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        return parsed.filter((ts) => typeof ts === 'number' && now - ts < windowMs);
      }
    }
  } catch {
    // Storage unavailable (private mode, etc.)
  }

  memoryTimestamps = memoryTimestamps.filter((ts) => now - ts < windowMs);
  return [...memoryTimestamps];
}

function writeSoftLimitTimestamps(timestamps) {
  memoryTimestamps = timestamps;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SOFT_LIMIT_STORAGE_KEY, JSON.stringify(timestamps));
    }
  } catch {
    // Ignore storage errors
  }
}

function checkAndRecordSoftLimit() {
  const valid = readSoftLimitTimestamps();
  if (valid.length >= AI_CONFIG.SOFT_RATE_LIMIT_MAX) {
    return false;
  }
  valid.push(Date.now());
  writeSoftLimitTimestamps(valid);
  return true;
}

/**
 * Queries the Vercel Express backend Gemini Interactions API route (`POST /api/chatbot/query`).
 * API keys live strictly on the Vercel backend — never in frontend code or GitHub.
 */
export const queryAiAssistant = async ({ message, history }) => {
  const debug = isChatDebugEnabled();
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      success: false,
      errorType: 'OFFLINE',
      message: CHATBOT_STRINGS.OFFLINE_ERROR,
      showContactLink: false,
      canRetry: true
    };
  }

  const trimmed = (message || '').trim();
  if (!trimmed) {
    return {
      success: false,
      errorType: 'INVALID_INPUT',
      message: CHATBOT_STRINGS.INVALID_INPUT_ERROR,
      showContactLink: false,
      canRetry: false
    };
  }

  if (trimmed.length > AI_CONFIG.MAX_MESSAGE_LENGTH) {
    return {
      success: false,
      errorType: 'MESSAGE_TOO_LONG',
      message: CHATBOT_STRINGS.MESSAGE_TOO_LONG_ERROR(AI_CONFIG.MAX_MESSAGE_LENGTH),
      showContactLink: false,
      canRetry: false
    };
  }

  // Client-side soft UX limit
  if (!checkAndRecordSoftLimit()) {
    return {
      success: false,
      errorType: 'RATE_LIMIT',
      message: CHATBOT_STRINGS.SOFT_LIMIT_ERROR,
      showContactLink: true,
      canRetry: false
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AI_CONFIG.REQUEST_TIMEOUT_MS);
  const endpoint = `${API_URL}/api/chatbot/query`;

  try {
    const headers = { 'Content-Type': 'application/json' };
    let hasAuth = false;
    let hasAppCheck = false;

    if (auth?.currentUser) {
      try {
        const idToken = await auth.currentUser.getIdToken(false);
        if (idToken) {
          headers['Authorization'] = `Bearer ${idToken}`;
          hasAuth = true;
        }
      } catch (authErr) {
        if (debug) console.log(`[ChatDebug] Auth token skipped: ${authErr.message}`);
      }
    }

    const appCheckToken = await getAppCheckToken();
    if (appCheckToken) {
      headers['X-Firebase-AppCheck'] = appCheckToken;
      hasAppCheck = true;
    }

    const sanitizedHistory = Array.isArray(history)
      ? history
          .filter((m) => m && !m.isError && !m.isWelcome && typeof m.text === 'string' && m.text.trim())
          .slice(-AI_CONFIG.MAX_HISTORY_MESSAGES)
          .map((m) => ({
            role: m.role === 'assistant' || m.role === 'model' ? 'assistant' : 'user',
            content: String(m.text)
          }))
      : [];

    if (debug) {
      console.log(
        `[ChatDebug] Request endpoint=${endpoint} msgLen=${trimmed.length} history=${sanitizedHistory.length} auth=${hasAuth} appCheck=${hasAppCheck}`
      );
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        message: trimmed,
        history: sanitizedHistory
      })
    });

    clearTimeout(timeoutId);

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    const latencyMs = Math.round(
      (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt
    );

    if (debug) {
      console.log(
        `[ChatDebug] Response status=${response.status} latencyMs=${latencyMs} errorCode=${data?.error || 'none'} hasReply=${Boolean(data?.reply)}`
      );
    }

    if (response.ok && data?.reply) {
      return {
        success: true,
        reply: data.reply,
        sources: Array.isArray(data.sources) ? data.sources : []
      };
    }

    if (response.status === 429) {
      return {
        success: false,
        errorType: 'RATE_LIMIT',
        message: data?.message || CHATBOT_STRINGS.RATE_LIMIT_ERROR,
        showContactLink: true,
        canRetry: false
      };
    }

    if (response.status === 400) {
      return {
        success: false,
        errorType: 'BAD_REQUEST',
        message: data?.message || CHATBOT_STRINGS.INVALID_INPUT_ERROR,
        showContactLink: false,
        canRetry: true
      };
    }

    console.error(
      `[Chatbot] Backend error: status=${response.status} code=${data?.error || 'none'}`
    );
    return {
      success: false,
      errorType: 'API_ERROR',
      message: CHATBOT_STRINGS.GENERIC_ERROR,
      showContactLink: true,
      canRetry: true
    };
  } catch (err) {
    clearTimeout(timeoutId);
    const isTimeout = err?.name === 'AbortError';
    console.error(
      `[Chatbot] Request failed: type=${isTimeout ? 'timeout' : 'network'} message=${String(err?.message || err).slice(0, 200)}`
    );
    return {
      success: false,
      errorType: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
      message: CHATBOT_STRINGS.GENERIC_ERROR,
      showContactLink: true,
      canRetry: true
    };
  }
};

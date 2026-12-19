import { API_URL } from '../config';
import { auth, getAppCheckToken } from '../firebase';
import { AI_CONFIG, CHATBOT_STRINGS } from '../config/aiConfig';

/**
 * Dev-only debug flag enabled strictly via URL query `?chatdebug=1`.
 * Off by default in production. Never logs API keys or auth tokens.
 */
function isChatDebugEnabled() {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('chatdebug') === '1';
  } catch {
    return false;
  }
}

/**
 * Queries the secure backend Gemini chatbot endpoint.
 * Never masks errors with fake hardcoded replies.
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
        if (debug) console.log('[ChatDebug] Auth token skipped:', authErr.message);
      }
    }

    const appCheckToken = await getAppCheckToken();
    if (appCheckToken) {
      headers['X-Firebase-AppCheck'] = appCheckToken;
      hasAppCheck = true;
    }

    // Send only the last N non-error, non-welcome turns (excluding current user message)
    const sanitizedHistory = Array.isArray(history)
      ? history
          .filter((m) => m && !m.isError && !m.isWelcome && m.text)
          .slice(-AI_CONFIG.MAX_HISTORY_MESSAGES)
          .map((m) => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            content: String(m.text)
          }))
      : [];

    if (debug) {
      console.log('[ChatDebug] Request', {
        endpoint,
        messageLength: trimmed.length,
        historyCount: sanitizedHistory.length,
        hasAuth,
        hasAppCheck
      });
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
      console.log('[ChatDebug] Response', {
        status: response.status,
        latencyMs,
        errorCode: data?.error || null,
        hasReply: Boolean(data?.reply),
        sourcesCount: Array.isArray(data?.sources) ? data.sources.length : 0
      });
    }

    if (response.ok && data?.reply) {
      return {
        success: true,
        reply: data.reply,
        sources: Array.isArray(data.sources) ? data.sources : []
      };
    }

    if (response.status === 429) {
      const isDaily = data?.error === 'GLOBAL_DAILY_LIMIT' || data?.error === 'USER_DAILY_LIMIT';
      return {
        success: false,
        errorType: isDaily ? 'DAILY_LIMIT' : 'RATE_LIMIT',
        message: data?.message || (isDaily ? CHATBOT_STRINGS.DAILY_LIMIT_ERROR : CHATBOT_STRINGS.RATE_LIMIT_ERROR),
        showContactLink: isDaily,
        canRetry: !isDaily
      };
    }

    if (response.status === 400) {
      return {
        success: false,
        errorType: 'BAD_REQUEST',
        message: data?.message || CHATBOT_STRINGS.BAD_REQUEST_ERROR,
        showContactLink: false,
        canRetry: true
      };
    }

    console.error('[Chatbot] Request error status:', response.status, data?.error || '');
    return {
      success: false,
      errorType: 'API_ERROR',
      message: CHATBOT_STRINGS.GENERIC_ERROR,
      showContactLink: true,
      canRetry: true
    };
  } catch (err) {
    clearTimeout(timeoutId);
    const isTimeout = err.name === 'AbortError';
    if (debug) {
      console.log('[ChatDebug] Network/Timeout error', { isTimeout, message: err.message });
    }
    console.error('[Chatbot] Request failed:', isTimeout ? 'Timeout' : err.message);
    return {
      success: false,
      errorType: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
      message: CHATBOT_STRINGS.GENERIC_ERROR,
      showContactLink: true,
      canRetry: true
    };
  }
};

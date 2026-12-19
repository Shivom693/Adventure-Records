import { API_URL } from '../config';
import { auth, getAppCheckToken } from '../firebase';
import { AI_CONFIG } from '../config/aiConfig';

/**
 * Queries the secure backend Gemini chatbot endpoint.
 * Never returns fake hardcoded promo replies when the API fails.
 */
export const queryAiAssistant = async ({ message, history }) => {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      success: false,
      errorType: 'OFFLINE',
      message: AI_CONFIG.OFFLINE_MESSAGE,
      showContactLink: false,
      canRetry: true
    };
  }

  const trimmed = (message || '').trim();
  if (!trimmed) {
    return {
      success: false,
      errorType: 'INVALID_INPUT',
      message: 'Kripya koi sawaal ya message likhein.',
      showContactLink: false,
      canRetry: false
    };
  }

  if (trimmed.length > AI_CONFIG.MAX_MESSAGE_LENGTH) {
    return {
      success: false,
      errorType: 'MESSAGE_TOO_LONG',
      message: `Message bahut lamba hai. Kripya ${AI_CONFIG.MAX_MESSAGE_LENGTH} characters ke andar likhein.`,
      showContactLink: false,
      canRetry: false
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AI_CONFIG.REQUEST_TIMEOUT_MS);

  try {
    const headers = { 'Content-Type': 'application/json' };

    // Attach Firebase Auth token if user is signed in (for account release status & per-user limits)
    if (auth?.currentUser) {
      try {
        const idToken = await auth.currentUser.getIdToken(false);
        if (idToken) {
          headers['Authorization'] = `Bearer ${idToken}`;
        }
      } catch (authErr) {
        console.warn('[Chatbot] Auth token skipped:', authErr.message);
      }
    }

    // Attach Firebase App Check token when configured
    const appCheckToken = await getAppCheckToken();
    if (appCheckToken) {
      headers['X-Firebase-AppCheck'] = appCheckToken;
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

    const response = await fetch(`${API_URL}/api/chatbot/query`, {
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
        message: data?.message || 'Aaj ke liye chat ki limit khatam ho gayi hai, kal try karein ya Contact page pe likhein.',
        showContactLink: true,
        canRetry: false
      };
    }

    if (response.status === 400) {
      return {
        success: false,
        errorType: 'BAD_REQUEST',
        message: data?.message || 'Message process nahi ho saka. Kripya dobara likhkar try karein.',
        showContactLink: false,
        canRetry: true
      };
    }

    console.error('[Chatbot] API error status:', response.status, data?.error || '');
    return {
      success: false,
      errorType: 'API_ERROR',
      message: AI_CONFIG.GENERIC_ERROR_MESSAGE,
      showContactLink: true,
      canRetry: true
    };
  } catch (err) {
    clearTimeout(timeoutId);
    console.error('[Chatbot] Request failed:', err.name === 'AbortError' ? 'Timeout' : err.message);
    return {
      success: false,
      errorType: err.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
      message: AI_CONFIG.GENERIC_ERROR_MESSAGE,
      showContactLink: true,
      canRetry: true
    };
  }
};

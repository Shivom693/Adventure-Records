import {
  getAI,
  GoogleAIBackend,
  getGenerativeModel,
  HarmCategory,
  HarmBlockThreshold,
  ThinkingLevel
} from 'firebase/ai';
import { app, isConfigured } from '../firebase';
import {
  AI_CONFIG,
  CHAT_MODEL,
  CHATBOT_STRINGS,
  CHATBOT_SYSTEM_PROMPT
} from '../config/aiConfig';

/**
 * Dev-only debug flag enabled strictly via URL query `?chatdebug=1`.
 * Off by default in production. Never logs API keys, tokens, or full user prompts.
 */
function isChatDebugEnabled() {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('chatdebug') === '1';
  } catch {
    return false;
  }
}

// Client-side soft rate limit storage (UX ONLY — NOT real security protection).
// Anyone can bypass browser storage; actual enforcement comes from Firebase App Check
// (limited-use tokens), Firebase AI Logic per-user rate limit in Google Cloud Console,
// and Gemini API quota.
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
    // Storage unavailable (private mode, etc.) — fall back to in-memory list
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
    // Ignore storage quota/access errors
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

const SAFETY_SETTINGS = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
  }
];

let cachedModel = null;

function getChatModel() {
  if (cachedModel) return cachedModel;
  if (!isConfigured || !app) {
    throw new Error('Firebase app is not configured.');
  }

  // Always enable replay protection via limited-use App Check tokens
  const ai = getAI(app, {
    backend: new GoogleAIBackend(),
    useLimitedUseAppCheckTokens: true
  });

  cachedModel = getGenerativeModel(ai, {
    model: CHAT_MODEL,
    systemInstruction: CHATBOT_SYSTEM_PROMPT,
    generationConfig: {
      maxOutputTokens: AI_CONFIG.MAX_OUTPUT_TOKENS,
      temperature: AI_CONFIG.TEMPERATURE,
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.MINIMAL
      }
    },
    safetySettings: SAFETY_SETTINGS
  });

  return cachedModel;
}

/**
 * Formats conversation history for Firebase AI Logic (`user` / `model` roles).
 * Gemini requires history to begin with a `user` turn and never duplicate the active prompt.
 */
function buildGeminiHistory(history, currentMessage) {
  const sanitized = Array.isArray(history)
    ? history
        .filter((m) => m && !m.isError && !m.isWelcome && typeof m.text === 'string' && m.text.trim())
        .map((m) => ({
          role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
          text: m.text.trim().slice(0, AI_CONFIG.MAX_MESSAGE_LENGTH * 2)
        }))
    : [];

  if (
    sanitized.length > 0 &&
    sanitized[sanitized.length - 1].role === 'user' &&
    sanitized[sanitized.length - 1].text === currentMessage
  ) {
    sanitized.pop();
  }

  const trimmed = sanitized.slice(-AI_CONFIG.MAX_HISTORY_MESSAGES);
  while (trimmed.length > 0 && trimmed[0].role === 'model') {
    trimmed.shift();
  }

  return trimmed.map((m) => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));
}

function isRateLimitOrQuotaError(err) {
  const status = err?.customErrorData?.status ?? err?.status;
  const code = String(err?.code || '').toLowerCase();
  const message = String(err?.message || '').toLowerCase();
  return (
    status === 429 ||
    code.includes('429') ||
    code.includes('resource-exhausted') ||
    code.includes('quota') ||
    message.includes('429') ||
    message.includes('resource_exhausted') ||
    message.includes('quota') ||
    message.includes('rate limit') ||
    message.includes('too many requests')
  );
}

function isSafetyBlockReason(reason) {
  return (
    reason === 'SAFETY' ||
    reason === 'BLOCKLIST' ||
    reason === 'PROHIBITED_CONTENT' ||
    reason === 'IMAGE_SAFETY' ||
    reason === 'SPII'
  );
}

/**
 * Sends a chat message directly to Gemini via Firebase AI Logic (Gemini Developer API).
 * Supports real streaming via optional `onChunk(partialText)` callback.
 * Never exposes API keys, App Check tokens, or raw technical errors to the user.
 */
export const queryAiAssistant = async ({ message, history, onChunk }) => {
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

  // Client-side soft rate limit (UX only — not real security)
  if (!checkAndRecordSoftLimit()) {
    return {
      success: false,
      errorType: 'RATE_LIMIT',
      message: CHATBOT_STRINGS.SOFT_LIMIT_ERROR,
      showContactLink: true,
      canRetry: false
    };
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let timeoutId = null;
  let timedOut = false;

  try {
    const model = getChatModel();
    const geminiHistory = buildGeminiHistory(history, trimmed);
    const chat = model.startChat({ history: geminiHistory });

    if (debug) {
      console.log('[ChatDebug] Request', {
        backend: AI_CONFIG.BACKEND,
        model: CHAT_MODEL,
        messageLength: trimmed.length,
        historyCount: geminiHistory.length
      });
    }

    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        timedOut = true;
        if (controller) controller.abort();
        reject(new Error('AI request timed out'));
      }, AI_CONFIG.REQUEST_TIMEOUT_MS);
    });

    const runStream = async () => {
      const streamResult = await chat.sendMessageStream(trimmed, {
        timeout: AI_CONFIG.REQUEST_TIMEOUT_MS,
        ...(controller ? { signal: controller.signal } : {})
      });

      let accumulated = '';
      for await (const chunk of streamResult.stream) {
        if (timedOut) break;
        const piece = typeof chunk.text === 'function' ? chunk.text() : '';
        if (piece) {
          accumulated += piece;
          if (typeof onChunk === 'function') {
            onChunk(accumulated);
          }
        }
      }

      const finalResponse = await streamResult.response;
      if (!accumulated.trim() && finalResponse && typeof finalResponse.text === 'function') {
        accumulated = finalResponse.text() || '';
      }

      return { accumulated: accumulated.trim(), finalResponse };
    };

    const { accumulated, finalResponse } = await Promise.race([runStream(), timeoutPromise]);
    clearTimeout(timeoutId);

    const latencyMs = Math.round(
      (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt
    );

    if (debug) {
      console.log('[ChatDebug] Response', {
        model: CHAT_MODEL,
        latencyMs,
        hasReply: Boolean(accumulated),
        finishReason: finalResponse?.candidates?.[0]?.finishReason || null
      });
    }

    if (!accumulated) {
      const blockReason =
        finalResponse?.candidates?.[0]?.finishReason ||
        finalResponse?.promptFeedback?.blockReason;

      if (isSafetyBlockReason(blockReason)) {
        return {
          success: true,
          reply: CHATBOT_STRINGS.SAFETY_REFUSAL,
          sources: []
        };
      }

      throw new Error(`Empty response returned (reason: ${blockReason || 'unknown'})`);
    }

    return {
      success: true,
      reply: accumulated,
      sources: []
    };
  } catch (err) {
    if (timeoutId) clearTimeout(timeoutId);

    const status = err?.customErrorData?.status ?? err?.status ?? null;
    const code = err?.code || err?.name || 'error';
    const safeMessage = err?.message ? String(err.message).slice(0, 300) : 'Unknown error';

    // Log status code & error message only — never log API keys, tokens, or full user prompts
    console.error(
      `[Chatbot] Firebase AI Logic error: code=${code} status=${status ?? 'none'} message=${safeMessage}`
    );

    if (isRateLimitOrQuotaError(err)) {
      return {
        success: false,
        errorType: 'RATE_LIMIT',
        message: CHATBOT_STRINGS.RATE_LIMIT_ERROR,
        showContactLink: true,
        canRetry: false
      };
    }

    return {
      success: false,
      errorType: timedOut ? 'TIMEOUT' : 'API_ERROR',
      message: CHATBOT_STRINGS.GENERIC_ERROR,
      showContactLink: true,
      canRetry: true
    };
  }
};

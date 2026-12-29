/**
 * Adventure Records AI Chatbot Client Configuration
 * Technical constants only — NO API keys ever belong in frontend code, .env (VITE_*), or GitHub.
 * Actual Gemini Interactions API calls run strictly on the Vercel Express backend (/api/chatbot/query).
 * UI text lives in src/config/chatbotStrings.js.
 */

export { CHATBOT_STRINGS } from './chatbotStrings';

// Reference model name (overridable server-side via Vercel Env Var GEMINI_MODEL)
export const CHAT_MODEL = 'gemini-3.5-flash-lite';

export const AI_CONFIG = {
  CHAT_MODEL,
  BACKEND: 'vercel-gemini-interactions-api',

  // Client-side guards & conversation limits
  REQUEST_TIMEOUT_MS: 22000,
  MAX_MESSAGE_LENGTH: 500,
  MAX_HISTORY_MESSAGES: 10,
  MAX_OUTPUT_TOKENS: 500,

  // Client-side soft rate limit (UX ONLY — real protection runs on the Vercel backend)
  SOFT_RATE_LIMIT_MAX: 20,
  SOFT_RATE_LIMIT_WINDOW_MS: 10 * 60 * 1000
};

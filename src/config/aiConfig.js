/**
 * Adventure Records AI Chatbot Client Configuration
 * Uses Firebase AI Logic (Gemini Developer API) with App Check limited-use tokens.
 * No Gemini API key belongs anywhere in frontend code, .env, or GitHub.
 * UI text lives in src/config/chatbotStrings.js.
 * System prompt lives in src/config/chatbotSystemPrompt.js.
 */

export { CHATBOT_STRINGS } from './chatbotStrings';
export { CHATBOT_SYSTEM_PROMPT, CONTACT_URL, CONTACT_EMAIL } from './chatbotSystemPrompt';

/**
 * Current recommended low-cost Flash-Lite model supported by Firebase AI Logic.
 * Pricing reference (ai.google.dev/gemini-api/docs/pricing):
 *   - Free Tier (Spark plan, no billing needed): Free within rate limits
 *   - Paid Tier: $0.30 / 1M input tokens, $2.50 / 1M output tokens (incl. thinking)
 * Chosen over gemini-3.1-flash-lite (retiring May 7, 2027) and
 * gemini-3.8-flash / gemini-3.6-flash (doubling to $1.50/$7.50 on Jan 1, 2027).
 */
export const CHAT_MODEL = 'gemini-3.5-flash-lite';

export const AI_CONFIG = {
  CHAT_MODEL,
  BACKEND: 'firebase-ai-logic-gemini-developer-api',

  // Generation settings
  MAX_OUTPUT_TOKENS: 500,
  TEMPERATURE: 0.7,
  REQUEST_TIMEOUT_MS: 20000,

  // Conversation guards
  MAX_MESSAGE_LENGTH: 500,
  MAX_HISTORY_MESSAGES: 10,

  // Client-side soft rate limit (UX ONLY — NOT real security protection).
  // Real protection is enforced server-side by Firebase App Check (limited-use tokens),
  // Firebase AI Logic per-user rate limit (Google Cloud Console), and Gemini API quota.
  SOFT_RATE_LIMIT_MAX: 20,
  SOFT_RATE_LIMIT_WINDOW_MS: 10 * 60 * 1000
};

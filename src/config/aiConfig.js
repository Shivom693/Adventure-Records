/**
 * Adventure Records AI Chatbot Client Configuration
 * Technical constants only. No API keys ever belong here.
 * UI text lives in src/config/chatbotStrings.js.
 */

export { CHATBOT_STRINGS } from './chatbotStrings';

export const AI_CONFIG = {
  // Official current Gemini models (server executes actual calls using GEMINI_API_KEY)
  PRIMARY_MODEL: 'gemini-3.5-flash-lite',
  FALLBACK_MODEL: 'gemini-3.8-flash',

  // Optional Google Search Grounding flag (default OFF on server)
  ENABLE_SEARCH_GROUNDING: false,

  // Client-side guards & conversation context limits
  REQUEST_TIMEOUT_MS: 20000,
  MAX_MESSAGE_LENGTH: 500,
  MAX_HISTORY_MESSAGES: 10,
  MAX_OUTPUT_TOKENS: 500
};

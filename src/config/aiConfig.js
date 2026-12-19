/**
 * Adventure Records AI Chatbot Client Configuration
 * Mirror of server-side model & limit constants. No API keys ever belong here.
 */

export const AI_CONFIG = {
  // Official current Gemini models (server executes actual calls using GEMINI_API_KEY)
  PRIMARY_MODEL: 'gemini-3.5-flash-lite',
  FALLBACK_MODEL: 'gemini-3.8-flash',

  // Optional Google Search Grounding status flag (default OFF on server)
  ENABLE_SEARCH_GROUNDING: false,

  // Client-side guards & conversation context limits
  REQUEST_TIMEOUT_MS: 20000,
  MAX_MESSAGE_LENGTH: 500,
  MAX_HISTORY_MESSAGES: 10,
  MAX_OUTPUT_TOKENS: 500,

  // Chatbot copy
  WELCOME_MESSAGE: 'Kuch bhi poochiye. Music release, pricing, ya koi bhi sawaal.',
  SUGGESTED_QUESTIONS: [
    'Single release ka kitna lagega?',
    'ISRC kya hota hai?',
    'Aaj kya haal hai?'
  ],
  PRIVACY_WARNING: 'Chat mein password, OTP, ya card number share na karein.',
  GENERIC_ERROR_MESSAGE: 'Abhi jawab nahi de pa raha. Kripya contact page pe likhiye ya thodi der baad try karein.',
  OFFLINE_MESSAGE: 'Internet connection nahi hai. Connection check karke dobara try karein.'
};

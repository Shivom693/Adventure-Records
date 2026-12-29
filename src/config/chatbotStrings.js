/**
 * Centralized English UI Strings for the Adventure Records Chatbot.
 * Keep all user-facing widget labels, errors, and aria-labels here.
 */

export const CHATBOT_STRINGS = {
  TITLE: 'Adventure Assistant',
  SUBTITLE: 'General & Support Chat',

  // Button titles & accessibility labels
  LAUNCHER_TITLE: 'Open Chat Assistant',
  LAUNCHER_ARIA: 'Open chat assistant',
  DIALOG_ARIA: 'Adventure Records chat assistant',
  CLEAR_TITLE: 'Clear Chat',
  CLEAR_ARIA: 'Clear chat history',
  CLOSE_TITLE: 'Close Chat',
  CLOSE_ARIA: 'Close chat window',
  SEND_TITLE: 'Send Message',
  SEND_ARIA: 'Send message',
  INPUT_ARIA: 'Chat message input',

  // Input & status text
  INPUT_PLACEHOLDER: 'Type your message',
  OFFLINE_PLACEHOLDER: 'Offline mode active',
  OFFLINE_BANNER: 'Offline mode: No internet connection.',
  TYPING: 'Typing...',
  PRIVACY_WARNING: 'Do not share passwords, OTPs or card numbers. Chats may be processed by Google.',
  SOURCES_LABEL: 'Sources',

  // Welcome message & 3 suggested starter prompts
  WELCOME_MESSAGE: 'Ask me anything. Music release, pricing, or any other question.',
  SUGGESTED_QUESTIONS: [
    'How much does a single release cost?',
    'What is an ISRC?',
    'How does royalty payout work?'
  ],

  // Error & limit messages
  GENERIC_ERROR: 'Sorry, I could not answer right now. Please try again in a moment or write to us on the Contact page.',
  RATE_LIMIT_ERROR: 'Chat is busy right now. Please try again in a few minutes or write to us on the Contact page.',
  SOFT_LIMIT_ERROR: 'Chat is busy right now. Please try again in a few minutes or write to us on the Contact page.',
  SAFETY_REFUSAL: 'I cannot answer that request. Please ask something else.',
  OFFLINE_ERROR: 'No internet connection. Please check your network and try again.',
  INVALID_INPUT_ERROR: 'Please enter a message.',
  MESSAGE_TOO_LONG_ERROR: (max) => `Message is too long. Please keep it under ${max} characters.`,

  // Action labels
  CONTACT_LINK_TEXT: 'Contact page',
  CONTACT_BUTTON_TEXT: 'Contact Support',
  RETRY_BUTTON_TEXT: 'Retry'
};

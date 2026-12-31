/**
 * Centralized Promotional Offer Configuration (Server-Side Source of Truth).
 * Dates strictly include India Standard Time (+05:30) offsets.
 * Can be overridden live without redeploy via Firestore doc: config/newYearOffer
 * (readable publicly, writable ONLY by Admin / server Admin SDK).
 */

export const DEFAULT_OFFER_CONFIG = {
  OFFER_ID: 'new-year-2027',
  OFFER_NAME: 'New Year Offer',
  OFFER_ENABLED: process.env.OFFER_ENABLED !== 'false',
  // Starts 31 December 2026 (active immediately)
  OFFER_START: process.env.OFFER_START || '2026-12-31T00:00:00+05:30',
  // Ends 7 January 2027, 23:59:59 IST
  OFFER_END: process.env.OFFER_END || '2027-01-07T23:59:59+05:30',
  FREE_RELEASES_PER_ACCOUNT: Math.max(1, Number(process.env.FREE_RELEASES_PER_ACCOUNT) || 1),
  ELIGIBLE_USERS: 'all', // both new and existing verified accounts
  REGULAR_PRICES: {
    Single: 100,
    EP: 500,
    Album: 1000
  }
};

export const OFFER_MESSAGES = {
  BANNER_TEXT:
    'New Year offer: your first release is free until 7 January 2027. After that, regular pricing applies.',
  PRICING_LABEL: 'Free until 7 Jan 2027 (one release per account)',
  ALREADY_USED: 'Your free release has been used.',
  OFFER_ENDED: 'The offer has ended.',
  OFFER_ENDED_ON_SUBMIT:
    'The offer has ended. Regular pricing now applies for this release.',
  EMAIL_NOT_VERIFIED:
    'Please verify your email address before claiming your free New Year release.'
};

/**
 * Evaluates offer state strictly from server clock (never client clock).
 */
export function evaluateOfferState(config = DEFAULT_OFFER_CONFIG, nowMs = Date.now()) {
  const startMs = Date.parse(config.OFFER_START);
  const endMs = Date.parse(config.OFFER_END);
  const enabled = Boolean(config.OFFER_ENABLED);
  const validRange = Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs;
  const isActive = enabled && validRange && nowMs >= startMs && nowMs <= endMs;
  const hasEnded = Number.isFinite(endMs) && nowMs > endMs;
  const notStarted = enabled && validRange && nowMs < startMs;

  return {
    offerId: config.OFFER_ID || DEFAULT_OFFER_CONFIG.OFFER_ID,
    offerName: config.OFFER_NAME || DEFAULT_OFFER_CONFIG.OFFER_NAME,
    enabled,
    offerStart: config.OFFER_START,
    offerEnd: config.OFFER_END,
    endDateLabel: '7 January 2027',
    endTimeLabel: '7 January 2027, 23:59:59 IST',
    freeReleasesPerAccount: Math.max(1, Number(config.FREE_RELEASES_PER_ACCOUNT) || 1),
    regularPrices: config.REGULAR_PRICES || DEFAULT_OFFER_CONFIG.REGULAR_PRICES,
    isActive,
    hasEnded,
    notStarted,
    serverNow: new Date(nowMs).toISOString()
  };
}

/**
 * Loads effective offer config from Firestore `config/newYearOffer` if Firebase Admin is initialized,
 * otherwise falls back cleanly to DEFAULT_OFFER_CONFIG.
 */
let cachedRemoteConfig = null;
let cachedRemoteAt = 0;
const REMOTE_CACHE_TTL_MS = 15000;

export async function getEffectiveOfferConfig({ bypassCache = false } = {}) {
  const now = Date.now();
  if (!bypassCache && cachedRemoteConfig && now - cachedRemoteAt < REMOTE_CACHE_TTL_MS) {
    return cachedRemoteConfig;
  }

  let merged = { ...DEFAULT_OFFER_CONFIG };
  try {
    const { getApps } = await import('firebase-admin/app');
    if (getApps().length > 0) {
      const { getFirestore } = await import('firebase-admin/firestore');
      const snap = await getFirestore().collection('config').doc('newYearOffer').get();
      if (snap.exists) {
        const data = snap.data() || {};
        if (typeof data.OFFER_ENABLED === 'boolean') merged.OFFER_ENABLED = data.OFFER_ENABLED;
        if (typeof data.OFFER_START === 'string' && data.OFFER_START.trim()) {
          merged.OFFER_START = data.OFFER_START.trim();
        }
        if (typeof data.OFFER_END === 'string' && data.OFFER_END.trim()) {
          merged.OFFER_END = data.OFFER_END.trim();
        }
        if (Number.isFinite(Number(data.FREE_RELEASES_PER_ACCOUNT)) && Number(data.FREE_RELEASES_PER_ACCOUNT) >= 0) {
          merged.FREE_RELEASES_PER_ACCOUNT = Number(data.FREE_RELEASES_PER_ACCOUNT);
        }
        if (typeof data.OFFER_ID === 'string' && data.OFFER_ID.trim()) {
          merged.OFFER_ID = data.OFFER_ID.trim();
        }
      }
    }
  } catch {
    // Fall back to server env/default config silently
  }

  cachedRemoteConfig = merged;
  cachedRemoteAt = now;
  return merged;
}

export function clearOfferConfigCache() {
  cachedRemoteConfig = null;
  cachedRemoteAt = 0;
}

/**
 * Returns the dynamic chatbot offer fact line ONLY when the offer is currently active.
 * Automatically disappears after OFFER_END or when OFFER_ENABLED is false.
 */
export function buildOfferChatbotFact(config = DEFAULT_OFFER_CONFIG, nowMs = Date.now()) {
  const state = evaluateOfferState(config, nowMs);
  if (!state.isActive) {
    return '';
  }
  return `- Active promotional offer (${state.offerId}): New Year offer — your first release (Single, EP, or Album) is free until ${state.endTimeLabel}. Limit: ${state.freeReleasesPerAccount} free release per verified account (new and existing accounts eligible). Normal content policy and copyright review still apply. Exact conditions are in the Offer terms modal on the website. After ${state.endTimeLabel}, regular one-time pricing applies (Single ₹100, EP ₹500, Album ₹1,000). Not a subscription or auto-debit.`;
}

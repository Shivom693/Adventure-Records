import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  ReCaptchaV3Provider,
  getToken as getAppCheckSdkToken
} from 'firebase/app-check';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Check if Firebase variables are configured
const isConfigured = Boolean(firebaseConfig.apiKey) &&
  firebaseConfig.apiKey !== 'your_firebase_api_key_here' &&
  !firebaseConfig.apiKey.startsWith('your_');

let app;
let auth;
let googleProvider;
let db;
let storage;
let appCheck;

if (isConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);

    // Explicitly configure LOCAL persistence for permanent authentication
    setPersistence(auth, browserLocalPersistence).catch((err) => {
      console.warn('Failed to set browserLocalPersistence:', err);
    });

    db = getFirestore(app);
    storage = getStorage(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });

    // Initialize Firebase App Check when a public reCAPTCHA site key is configured.
    // For local development ONLY, set VITE_APP_CHECK_DEBUG_TOKEN=true in an untracked
    // .env.local file (NEVER commit debug tokens or .env.local to Git).
    const siteKey = (import.meta.env.VITE_RECAPTCHA_SITE_KEY || '').trim();
    const hasValidSiteKey =
      Boolean(siteKey) &&
      !siteKey.startsWith('your_');

    if (typeof window !== 'undefined' && hasValidSiteKey) {
      if (import.meta.env.DEV && import.meta.env.VITE_APP_CHECK_DEBUG_TOKEN) {
        self.FIREBASE_APPCHECK_DEBUG_TOKEN =
          import.meta.env.VITE_APP_CHECK_DEBUG_TOKEN === 'true'
            ? true
            : import.meta.env.VITE_APP_CHECK_DEBUG_TOKEN;
      }
      const providerType = (import.meta.env.VITE_APP_CHECK_PROVIDER || 'enterprise').toLowerCase();
      const provider =
        providerType === 'v3'
          ? new ReCaptchaV3Provider(siteKey)
          : new ReCaptchaEnterpriseProvider(siteKey);

      appCheck = initializeAppCheck(app, {
        provider,
        isTokenAutoRefreshEnabled: true
      });
    } else if (typeof window !== 'undefined' && import.meta.env.DEV) {
      console.warn('Firebase App Check site key (VITE_RECAPTCHA_SITE_KEY) is not set.');
    }
  } catch (error) {
    console.error('Firebase client initialization failed:', error);
  }
}

/**
 * Safely returns a Firebase App Check token when App Check is configured.
 * Returns null gracefully if App Check is not yet enabled.
 */
export async function getAppCheckToken() {
  if (!appCheck) return null;
  try {
    const result = await getAppCheckSdkToken(appCheck, false);
    return result?.token || null;
  } catch (err) {
    console.warn('App Check token fetch skipped:', err.message);
    return null;
  }
}

export { app, auth, googleProvider, db, storage, appCheck, isConfigured };
export default auth;

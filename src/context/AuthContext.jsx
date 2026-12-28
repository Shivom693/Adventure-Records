import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
import { auth, googleProvider, isConfigured } from '../firebase';
import { API_URL, ADMIN_EMAIL } from '../config';
import { unsubscribeAllListeners } from '../utils/snapshotRegistry';

const USER_LOCAL_KEYS = ['user', 'token', 'tokenSource', 'authMode', 'activeUser'];
const USER_SESSION_KEYS = ['pending_otp_session'];
const AUTH_CHANNEL_NAME = 'adventure_records_auth';
const LOGOUT_STORAGE_SIGNAL = 'auth_logout_event';

const PROTECTED_PATH_PREFIXES = ['/dashboard', '/upload', '/settings', '/admin'];

const isProtectedPath = (pathname = '') =>
  PROTECTED_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

const clearUserStorage = () => {
  try {
    for (const key of USER_LOCAL_KEYS) {
      localStorage.removeItem(key);
    }
  } catch (err) {
    console.warn('[Auth] localStorage cleanup error:', err?.message);
  }
  try {
    for (const key of USER_SESSION_KEYS) {
      sessionStorage.removeItem(key);
    }
  } catch (err) {
    console.warn('[Auth] sessionStorage cleanup error:', err?.message);
  }
};

const broadcastLogout = () => {
  const payload = { type: 'LOGOUT', ts: Date.now() };
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(AUTH_CHANNEL_NAME);
      ch.postMessage(payload);
      ch.close();
    }
  } catch {
    // Ignore unsupported environments
  }
  try {
    localStorage.setItem(LOGOUT_STORAGE_SIGNAL, String(payload.ts));
    localStorage.removeItem(LOGOUT_STORAGE_SIGNAL);
  } catch {
    // Ignore storage errors
  }
};

const AuthContext = createContext({
  user: null,
  firebaseUser: null,
  authLoading: true,
  loggingOut: false,
  logoutError: '',
  isAuthenticated: false,
  login: async () => {},
  loginWithGoogle: async () => {},
  signup: async () => {},
  logout: async () => ({ success: true }),
  logoutUser: async () => ({ success: true }),
  clearLogoutError: () => {},
  mapFirebaseAuthError: () => ''
});

/**
 * Maps Firebase Auth error codes to user-friendly messages
 */
export const mapFirebaseAuthError = (error) => {
  if (!error) return 'An unknown authentication error occurred.';
  const code = error.code || error.message || '';

  if (code.includes('auth/invalid-credential') || code.includes('auth/invalid-login-credentials')) {
    return 'Invalid email address or password. Please check your credentials.';
  }
  if (code.includes('auth/user-not-found')) {
    return 'No account found with this email address. Please sign up first.';
  }
  if (code.includes('auth/wrong-password')) {
    return 'Incorrect password. Please try again or click "Forgot Password".';
  }
  if (code.includes('auth/email-already-in-use')) {
    return 'An account with this email address already exists. Please sign in.';
  }
  if (code.includes('auth/weak-password')) {
    return 'Password is too weak. Please use at least 8 characters with numbers & symbols.';
  }
  if (code.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (code.includes('auth/too-many-requests')) {
    return 'Too many failed login attempts. Please wait a few minutes before trying again.';
  }
  if (code.includes('auth/network-request-failed')) {
    return 'Network connection error. Please check your internet connection.';
  }
  if (code.includes('auth/popup-closed-by-user')) {
    return 'Google Sign-In popup was closed before completing authentication.';
  }
  if (code.includes('auth/popup-blocked')) {
    return 'Google Sign-In popup was blocked by your browser. Please allow popups for this site.';
  }
  if (code.includes('auth/account-exists-with-different-credential')) {
    return 'An account already exists with the same email address using a different sign-in method.';
  }
  if (code.includes('auth/unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    return `This web domain (${host}) is not authorized in Firebase Authentication Console.`;
  }

  return error.message || 'Authentication failed. Please try again.';
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  // Monotonic epoch prevents slow in-flight login/sync calls from resurrecting state after logout
  const authEpochRef = useRef(0);
  const isLoggingOutRef = useRef(false);

  const clearLogoutError = useCallback(() => setLogoutError(''), []);

  // Build cohesive user profile isolated per account
  const buildUserProfile = useCallback(async (fbUser, epoch) => {
    if (!fbUser || epoch !== authEpochRef.current) return null;

    let storedUser = null;
    try {
      const raw = localStorage.getItem('user');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.uid === fbUser.uid || parsed.email?.toLowerCase() === fbUser.email?.toLowerCase())) {
          storedUser = parsed;
        } else {
          clearUserStorage();
        }
      }
    } catch {
      clearUserStorage();
    }

    const email = fbUser.email ? fbUser.email.toLowerCase().trim() : '';
    const displayName =
      fbUser.displayName || storedUser?.artistName || storedUser?.name || (email ? email.split('@')[0] : 'Artist');
    const role = email === ADMIN_EMAIL ? 'Admin' : 'Artist';

    let token = '';
    const existingToken = storedUser ? localStorage.getItem('token') : null;
    const existingSource = storedUser ? localStorage.getItem('tokenSource') : null;
    if (existingToken && existingSource === 'backend' && !existingToken.startsWith('firebase-')) {
      token = existingToken;
    } else {
      try {
        token = await fbUser.getIdToken();
      } catch {
        token = `firebase-${fbUser.uid}`;
      }
    }

    // Abort if logout/new auth started while awaiting token
    if (epoch !== authEpochRef.current || isLoggingOutRef.current) {
      return null;
    }

    const profile = {
      uid: fbUser.uid,
      email,
      name: displayName,
      artistName: displayName,
      role,
      isOtpVerified: true,
      emailVerified: fbUser.emailVerified,
      photoURL: fbUser.photoURL || null
    };

    localStorage.setItem('user', JSON.stringify(profile));
    localStorage.setItem('token', token);
    localStorage.setItem('authMode', 'firebase');
    if (!existingSource) {
      localStorage.setItem('tokenSource', 'firebase');
    }

    return profile;
  }, []);

  // Verify standalone backend Admin JWT session via /api/auth/me
  const verifyStandaloneBackendSession = useCallback(async (token) => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`${API_URL}/api/auth/me`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
        cache: 'no-store',
        signal: controller.signal
      }).finally(() => clearTimeout(timer));

      if (res.status === 401 || res.status === 403 || res.status === 404) {
        return { valid: false };
      }
      if (!res.ok) {
        // Transient server error — keep only if token is still present and unexpired locally
        return { valid: false };
      }
      const data = await res.json().catch(() => null);
      if (data?.user) {
        return { valid: true, user: data.user };
      }
      return { valid: false };
    } catch {
      // Do not keep unverified backend session active if verification cannot be confirmed
      return { valid: false };
    }
  }, []);

  // Apply immediate local logout reaction (used by cross-tab events too)
  const applyLocalLoggedOutState = useCallback((shouldRedirect = false) => {
    authEpochRef.current += 1;
    unsubscribeAllListeners();
    clearUserStorage();
    setUser(null);
    setFirebaseUser(null);
    setAuthLoading(false);
    window.dispatchEvent(new Event('app-logout'));

    if (shouldRedirect && typeof window !== 'undefined' && isProtectedPath(window.location.pathname)) {
      const dest = window.location.pathname.startsWith('/admin') ? '/admin-login' : '/login';
      window.location.replace(dest);
    }
  }, []);

  useEffect(() => {
    let unsubscribe = () => {};

    if (isConfigured && auth) {
      // Single global Firebase Auth listener
      unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        const epoch = authEpochRef.current;

        if (isLoggingOutRef.current) {
          return;
        }

        if (fbUser) {
          setFirebaseUser(fbUser);
          const profile = await buildUserProfile(fbUser, epoch);
          if (epoch === authEpochRef.current && !isLoggingOutRef.current && profile) {
            setUser(profile);
          }
          if (epoch === authEpochRef.current) {
            setAuthLoading(false);
          }
          return;
        }

        // Firebase user is null
        setFirebaseUser(null);
        const authMode = localStorage.getItem('authMode');
        const token = localStorage.getItem('token');
        const tokenSource = localStorage.getItem('tokenSource');

        // Only verify standalone backend Admin login (never resurrect a logged-out Firebase session)
        if (
          authMode === 'backend' &&
          token &&
          tokenSource === 'backend' &&
          !token.startsWith('firebase-') &&
          !token.startsWith('token_')
        ) {
          const check = await verifyStandaloneBackendSession(token);
          if (epoch !== authEpochRef.current || isLoggingOutRef.current) return;
          if (check.valid && check.user) {
            setUser(check.user);
            localStorage.setItem('user', JSON.stringify(check.user));
          } else {
            clearUserStorage();
            setUser(null);
          }
        } else {
          unsubscribeAllListeners();
          clearUserStorage();
          setUser(null);
        }

        if (epoch === authEpochRef.current) {
          setAuthLoading(false);
        }
      });
    } else {
      clearUserStorage();
      setUser(null);
      setAuthLoading(false);
    }

    // Intra-tab auth-change listener (also handles explicit clears!)
    const handleAuthChange = () => {
      try {
        const raw = localStorage.getItem('user');
        if (raw) {
          setUser(JSON.parse(raw));
        } else {
          setUser(null);
          setFirebaseUser(null);
        }
      } catch {
        setUser(null);
        setFirebaseUser(null);
      }
    };

    // Multi-tab logout synchronization via BroadcastChannel
    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
        channel.onmessage = (event) => {
          if (event?.data?.type === 'LOGOUT') {
            applyLocalLoggedOutState(true);
          }
        };
      }
    } catch {
      channel = null;
    }

    // Multi-tab logout synchronization via storage event fallback
    const handleStorage = (event) => {
      if (
        event.key === LOGOUT_STORAGE_SIGNAL ||
        (event.key === 'user' && event.newValue === null) ||
        (event.key === 'token' && event.newValue === null)
      ) {
        applyLocalLoggedOutState(true);
      }
    };

    window.addEventListener('auth-change', handleAuthChange);
    window.addEventListener('storage', handleStorage);

    return () => {
      unsubscribe();
      if (channel) channel.close();
      window.removeEventListener('auth-change', handleAuthChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, [buildUserProfile, verifyStandaloneBackendSession, applyLocalLoggedOutState]);

  // Email / Password Login
  const login = async (email, password) => {
    if (!isConfigured || !auth) {
      throw new Error('Firebase authentication is not configured.');
    }
    const epoch = ++authEpochRef.current;
    setLogoutError('');
    await setPersistence(auth, browserLocalPersistence);
    const userCredential = await signInWithEmailAndPassword(auth, email.toLowerCase().trim(), password);
    const profile = await buildUserProfile(userCredential.user, epoch);
    if (!profile || epoch !== authEpochRef.current) return null;
    setUser(profile);
    setFirebaseUser(userCredential.user);
    window.dispatchEvent(new Event('auth-change'));
    return profile;
  };

  const syncWithBackend = async (profile, fbUser = null, epoch = authEpochRef.current) => {
    if (!profile?.email || epoch !== authEpochRef.current) return;
    try {
      const backendUrl = API_URL || import.meta.env.VITE_API_URL || 'http://localhost:5000';
      let idToken = '';
      if (fbUser && typeof fbUser.getIdToken === 'function') {
        idToken = await fbUser.getIdToken();
      } else if (auth?.currentUser) {
        idToken = await auth.currentUser.getIdToken();
      }
      if (!idToken || epoch !== authEpochRef.current || isLoggingOutRef.current) return;

      const res = await fetch(`${backendUrl}/api/auth/firebase-sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        credentials: 'include',
        body: JSON.stringify({
          email: profile.email,
          name: profile.name,
          artistName: profile.artistName,
          firebaseUid: profile.uid,
          idToken
        })
      });
      if (res.ok && epoch === authEpochRef.current && !isLoggingOutRef.current) {
        const data = await res.json().catch(() => ({}));
        if (data.token) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('tokenSource', 'backend');
          localStorage.setItem('authMode', 'firebase');
        }
      }
    } catch {
      // Backend offline fallback - Firebase session stays active
    }
  };

  // Google OAuth Login / Sign Up
  const loginWithGoogle = async () => {
    if (!isConfigured || !auth) {
      throw new Error('Firebase authentication is not configured.');
    }
    const epoch = ++authEpochRef.current;
    setLogoutError('');
    await setPersistence(auth, browserLocalPersistence);
    const result = await signInWithPopup(auth, googleProvider);
    const profile = await buildUserProfile(result.user, epoch);
    if (!profile || epoch !== authEpochRef.current) return null;
    await syncWithBackend(profile, result.user, epoch);
    if (epoch !== authEpochRef.current) return null;
    setUser(profile);
    setFirebaseUser(result.user);
    window.dispatchEvent(new Event('auth-change'));
    return profile;
  };

  // Email / Password Registration
  const signup = async (email, password, name) => {
    if (!isConfigured || !auth) {
      throw new Error('Firebase authentication is not configured.');
    }
    const epoch = ++authEpochRef.current;
    setLogoutError('');
    await setPersistence(auth, browserLocalPersistence);
    const userCredential = await createUserWithEmailAndPassword(auth, email.toLowerCase().trim(), password);
    if (name) {
      await updateProfile(userCredential.user, { displayName: name.trim() });
    }
    const profile = await buildUserProfile(userCredential.user, epoch);
    if (!profile || epoch !== authEpochRef.current) return null;
    await syncWithBackend(profile, userCredential.user, epoch);
    if (epoch !== authEpochRef.current) return null;
    setUser(profile);
    setFirebaseUser(userCredential.user);
    window.dispatchEvent(new Event('auth-change'));
    return profile;
  };

  /**
   * Central logoutUser function used across Navbar (desktop/mobile), SecuritySettings, VerifyOtp, and Admin.
   * Order:
   *   a) Unsubscribe all active Firestore onSnapshot listeners
   *   b) await signOut(auth) (surface error if it fails)
   *   c) Call backend /api/auth/logout to clear cookies and revoke session/refresh tokens
   *   d) Clear React user state and dispatch 'app-logout' (resets chatbot history & page state)
   *   e) Clear ONLY user-specific storage keys (preserve theme & cookie consent) + broadcast to other tabs
   *   f) Hard redirect via window.location.replace to defeat back-button / bfcache
   */
  const logoutUser = useCallback(async ({ redirectTo = '/login' } = {}) => {
    if (isLoggingOutRef.current) {
      return { success: false, inProgress: true };
    }

    isLoggingOutRef.current = true;
    setLoggingOut(true);
    setLogoutError('');
    authEpochRef.current += 1;

    // Capture auth metadata in memory before clearing (never console.log tokens)
    const capturedToken = localStorage.getItem('token') || '';
    const capturedUid = auth?.currentUser?.uid || user?.uid || '';

    // a) Unsubscribe all active Firestore listeners first
    unsubscribeAllListeners();

    // b) Sign out of Firebase Auth
    if (isConfigured && auth) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error('[Auth] Logout failed:', err?.code || err?.message || 'signOut error');
        isLoggingOutRef.current = false;
        setLoggingOut(false);
        setLogoutError('Logout failed, try again');
        return { success: false, error: 'Logout failed, try again' };
      }
    }

    // c) Notify backend to clear cookies, increment sessionVersion, and revoke refresh tokens
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      await fetch(`${API_URL}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(capturedToken ? { Authorization: `Bearer ${capturedToken}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify({ uid: capturedUid || undefined }),
        signal: controller.signal
      }).finally(() => clearTimeout(timer));
    } catch {
      // Do not block client logout if backend is temporarily unreachable
    }

    // d) Clear app state & notify global listeners (e.g. Chatbot history reset)
    setUser(null);
    setFirebaseUser(null);
    window.dispatchEvent(new Event('app-logout'));

    // e) Clear only user-specific storage keys (preserve theme & cookie consent) + sync other tabs
    clearUserStorage();
    window.dispatchEvent(new Event('auth-change'));
    broadcastLogout();

    // f) Hard redirect clears memory state and prevents back-button / bfcache flash
    if (redirectTo && typeof window !== 'undefined') {
      window.location.replace(redirectTo);
    } else {
      isLoggingOutRef.current = false;
      setLoggingOut(false);
    }

    return { success: true };
  }, [user]);

  const value = {
    user,
    firebaseUser,
    authLoading,
    loggingOut,
    logoutError,
    isAuthenticated: !authLoading && !loggingOut && !!user,
    login,
    loginWithGoogle,
    signup,
    logout: logoutUser,
    logoutUser,
    clearLogoutError,
    mapFirebaseAuthError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;

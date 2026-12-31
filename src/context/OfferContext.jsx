import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_URL } from '../config';
import { auth } from '../firebase';
import { useAuth } from './AuthContext';

const OfferContext = createContext(null);

const DEFAULT_OFFER_STATE = {
  offerId: 'new-year-2027',
  isActive: false,
  hasEnded: false,
  enabled: false,
  endDateLabel: '7 January 2027',
  endTimeLabel: '7 January 2027, 23:59:59 IST',
  freeReleasesPerAccount: 1,
  bannerText:
    'New Year offer: your first release is free until 7 January 2027. After that, regular pricing applies.',
  pricingLabel: 'Free until 7 Jan 2027 (one release per account)',
  regularPrices: { Single: 100, EP: 500, Album: 1000 },
  userStatus: {
    authenticated: false,
    emailVerified: false,
    claimedCount: 0,
    remainingFreeReleases: 0,
    eligible: false,
    reason: 'NOT_SIGNED_IN'
  }
};

export const OfferProvider = ({ children }) => {
  const { user } = useAuth();
  const [offer, setOffer] = useState(DEFAULT_OFFER_STATE);
  const [loadingOffer, setLoadingOffer] = useState(true);
  const [showOfferTerms, setShowOfferTerms] = useState(false);

  const refreshOffer = useCallback(async () => {
    try {
      const headers = {};
      if (auth?.currentUser) {
        try {
          const idToken = await auth.currentUser.getIdToken(false);
          if (idToken) headers['Authorization'] = `Bearer ${idToken}`;
        } catch {
          // Proceed unauthenticated if token fetch fails
        }
      } else {
        const storedToken = localStorage.getItem('token');
        if (storedToken) {
          headers['Authorization'] = `Bearer ${storedToken}`;
        }
      }

      const res = await fetch(`${API_URL}/api/offers/status`, {
        method: 'GET',
        headers,
        cache: 'no-store'
      });

      if (!res.ok) {
        setOffer((prev) => ({ ...prev, isActive: false }));
        return;
      }

      const data = await res.json();
      setOffer({
        ...DEFAULT_OFFER_STATE,
        ...data,
        userStatus: {
          ...DEFAULT_OFFER_STATE.userStatus,
          ...(data.userStatus || {})
        }
      });
    } catch {
      // Never assume offer is active if server status cannot be verified
      setOffer((prev) => ({ ...prev, isActive: false }));
    } finally {
      setLoadingOffer(false);
    }
  }, []);

  useEffect(() => {
    refreshOffer();
  }, [refreshOffer, user?.uid, user?.id, user?.emailVerified]);

  useEffect(() => {
    const onLogout = () => {
      setOffer((prev) => ({
        ...prev,
        userStatus: DEFAULT_OFFER_STATE.userStatus
      }));
    };
    window.addEventListener('app-logout', onLogout);
    return () => window.removeEventListener('app-logout', onLogout);
  }, []);

  const openOfferTerms = useCallback(() => setShowOfferTerms(true), []);
  const closeOfferTerms = useCallback(() => setShowOfferTerms(false), []);

  return (
    <OfferContext.Provider
      value={{
        offer,
        loadingOffer,
        refreshOffer,
        showOfferTerms,
        openOfferTerms,
        closeOfferTerms
      }}
    >
      {children}
    </OfferContext.Provider>
  );
};

export const useOffer = () => {
  const ctx = useContext(OfferContext);
  return ctx || {
    offer: DEFAULT_OFFER_STATE,
    loadingOffer: false,
    refreshOffer: () => {},
    showOfferTerms: false,
    openOfferTerms: () => {},
    closeOfferTerms: () => {}
  };
};

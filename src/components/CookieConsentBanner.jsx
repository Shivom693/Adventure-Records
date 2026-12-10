import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Lock, X } from 'lucide-react';
import { useCookieConsent } from '../context/CookieConsentContext';

const CookieConsentBanner = () => {
  const {
    consent,
    showBanner,
    setShowBanner,
    showSettings,
    acceptAll,
    rejectAll,
    saveConsent,
    openCookieSettings,
    closeCookieSettings
  } = useCookieConsent();

  const [localAnalytics, setLocalAnalytics] = useState(false);
  const [localMarketing, setLocalMarketing] = useState(false);
  const [localPreferences, setLocalPreferences] = useState(false);

  useEffect(() => {
    if (consent) {
      setLocalAnalytics(Boolean(consent.analytics));
      setLocalMarketing(Boolean(consent.marketing));
      setLocalPreferences(Boolean(consent.preferences));
    }
  }, [consent, showSettings]);

  const handleSavePreferences = () => {
    saveConsent({
      analytics: localAnalytics,
      marketing: localMarketing,
      preferences: localPreferences
    });
  };

  useEffect(() => {
    document.body.style.overflow = showSettings ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [showSettings]);

  return (
    <>
      {/* ── Compact Cookie Notice Popup ── */}
      <AnimatePresence>
        {showBanner && !showSettings && (
          <motion.div
            key="cookie-mini-popup"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            role="dialog"
            aria-live="polite"
            className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-[9999] w-[calc(100vw-2rem)] max-w-[440px]"
          >
            <div
              className="cookie-mini-popup rounded-none p-4 sm:p-5 border shadow-sm font-sans"
              style={{
                backgroundColor: '#ffffff',
                color: '#0a0a0a',
                borderColor: '#d4d4d8',
              }}
            >
              
              {/* Header row */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-[18px] h-[18px] shrink-0"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"
                      stroke="#52525b"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 3.2L5.4 5.6v5.49c0 4.2 2.8 8.1 6.6 9.2V3.2z"
                      fill="#a1a1aa"
                    />
                  </svg>
                  <h3
                    className="font-semibold text-[14px] sm:text-[15px] tracking-tight m-0"
                    style={{ color: '#0a0a0a' }}
                  >
                    This website uses cookies
                  </h3>
                </div>

                {/* Close 'X' Button */}
                <button
                  type="button"
                  onClick={() => setShowBanner(false)}
                  className="p-1 rounded-none transition-colors cursor-pointer"
                  style={{ color: '#71717a', background: 'transparent', border: 'none' }}
                  aria-label="Dismiss cookie notice"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body text */}
              <p
                className="text-[12px] sm:text-[12.5px] leading-relaxed my-2.5 font-normal"
                style={{ color: '#52525b' }}
              >
                We use cookies to personalise content and ads, to provide social media features and to analyse our traffic. We also share information about your use of our site with our social media, advertising and analytics partners who may combine it with other information that you’ve provided to them or that they’ve collected from your use of their services.
              </p>

              {/* Action buttons row */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={rejectAll}
                  className="cookie-btn-secondary flex-1 py-2 px-2.5 rounded-none font-semibold text-[12px] sm:text-[12.5px] transition-colors cursor-pointer text-center whitespace-nowrap"
                  style={{
                    backgroundColor: '#ffffff',
                    color: '#0a0a0a',
                    border: '1px solid #d4d4d8',
                  }}
                >
                  Essential Only
                </button>

                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="cookie-btn-secondary flex-1 py-2 px-2.5 rounded-none font-semibold text-[12px] sm:text-[12.5px] transition-colors cursor-pointer text-center whitespace-nowrap"
                  style={{
                    backgroundColor: '#ffffff',
                    color: '#0a0a0a',
                    border: '1px solid #d4d4d8',
                  }}
                >
                  Customize
                </button>

                <button
                  type="button"
                  onClick={acceptAll}
                  className="cookie-btn-primary flex-1 py-2 px-2.5 rounded-none font-bold text-[12px] sm:text-[12.5px] transition-colors cursor-pointer text-center whitespace-nowrap"
                  style={{
                    backgroundColor: '#0a0a0a',
                    color: '#ffffff',
                    border: '1px solid #0a0a0a',
                  }}
                >
                  Accept All
                </button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Re-open Cookie Button (bottom-left when closed) ── */}
      <AnimatePresence>
        {!showBanner && !showSettings && (
          <motion.button
            key="cookie-fab"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            type="button"
            onClick={() => setShowBanner(true)}
            title="Privacy & Cookie Preferences"
            aria-label="Open Privacy & Cookie Preferences"
            className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-[9990] p-2.5 rounded-none border shadow-sm transition-colors cursor-pointer flex items-center justify-center"
            style={{
              backgroundColor: '#ffffff',
              borderColor: '#d4d4d8',
              color: '#52525b',
            }}
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"
                stroke="#52525b"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 3.2L5.4 5.6v5.49c0 4.2 2.8 8.1 6.6 9.2V3.2z"
                fill="#a1a1aa"
              />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Full Settings Modal (Customize) ── */}
      <AnimatePresence>
        {showSettings && (
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/60"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-settings-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeCookieSettings();
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="cookie-mini-popup w-full max-w-xl max-h-[90vh] rounded-none p-6 sm:p-7 flex flex-col shadow-sm border overflow-hidden font-sans"
              style={{
                backgroundColor: '#ffffff',
                color: '#0a0a0a',
                borderColor: '#d4d4d8',
              }}
            >
              {/* Modal Header */}
              <div
                className="flex items-start justify-between pb-4 mb-4 border-b shrink-0"
                style={{ borderColor: '#e4e4e7' }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="p-2 rounded-none"
                    style={{ backgroundColor: '#0a0a0a', color: '#ffffff' }}
                  >
                    <Settings className="w-5 h-5" />
                  </div>
                  <div>
                    <h2
                      id="cookie-settings-title"
                      className="font-bold text-lg m-0"
                      style={{ color: '#0a0a0a' }}
                    >
                      Cookie Preferences
                    </h2>
                    <p
                      className="text-xs m-0 mt-0.5"
                      style={{ color: '#71717a' }}
                    >
                      Configure your cookie preferences. Essential cookies are required for system security.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeCookieSettings}
                  className="p-1.5 rounded-none transition-colors cursor-pointer"
                  style={{ color: '#71717a', background: 'transparent', border: 'none' }}
                  aria-label="Close settings"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body: Toggles */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                <SettingsCard
                  title="Necessary Cookies"
                  desc="Required for user authentication, session persistence, and API security."
                  alwaysOn
                />
                <SettingsCard
                  title="Analytics Cookies"
                  desc="Helps us understand platform usage patterns to optimize performance."
                  checked={localAnalytics}
                  onChange={setLocalAnalytics}
                />
                <SettingsCard
                  title="Marketing Cookies"
                  desc="Used to announce feature updates and evaluate distribution campaigns."
                  checked={localMarketing}
                  onChange={setLocalMarketing}
                />
                <SettingsCard
                  title="Preferences Cookies"
                  desc="Remembers your language, theme, and audio playback settings."
                  checked={localPreferences}
                  onChange={setLocalPreferences}
                />
              </div>

              {/* Modal Footer */}
              <div
                className="pt-4 mt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0"
                style={{ borderColor: '#e4e4e7' }}
              >
                <button
                  type="button"
                  onClick={rejectAll}
                  className="cookie-btn-secondary w-full sm:w-auto px-4 py-2.5 rounded-none font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                  style={{
                    backgroundColor: '#ffffff',
                    color: '#0a0a0a',
                    border: '1px solid #d4d4d8',
                  }}
                >
                  Reject All
                </button>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleSavePreferences}
                    className="cookie-btn-secondary flex-1 sm:flex-none px-4 py-2.5 rounded-none font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                    style={{
                      backgroundColor: '#ffffff',
                      color: '#0a0a0a',
                      border: '1px solid #d4d4d8',
                    }}
                  >
                    Save Preferences
                  </button>
                  <button
                    type="button"
                    onClick={acceptAll}
                    className="cookie-btn-primary flex-1 sm:flex-none px-5 py-2.5 rounded-none font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                    style={{
                      backgroundColor: '#0a0a0a',
                      color: '#ffffff',
                      border: '1px solid #0a0a0a',
                    }}
                  >
                    Accept All
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

/* ── Toggle Sub-component ── */
const SettingsCard = ({ title, desc, alwaysOn, checked, onChange }) => (
  <div
    className="cookie-settings-card p-3.5 sm:p-4 rounded-none border flex items-center justify-between gap-4"
    style={{
      backgroundColor: '#fafafa',
      borderColor: '#e4e4e7',
    }}
  >
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <span
          className="font-semibold text-sm"
          style={{ color: '#0a0a0a' }}
        >
          {title}
        </span>
        {alwaysOn ? (
          <span
            className="px-2 py-0.5 rounded-none text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
            style={{ backgroundColor: '#0a0a0a', color: '#ffffff' }}
          >
            <Lock className="w-2.5 h-2.5" /> Required
          </span>
        ) : (
          <span
            className="px-2 py-0.5 rounded-none text-[10px] font-semibold uppercase tracking-wider"
            style={{ backgroundColor: '#e4e4e7', color: '#52525b' }}
          >
            Optional
          </span>
        )}
      </div>
      <p
        className="text-xs m-0 leading-relaxed"
        style={{ color: '#71717a' }}
      >
        {desc}
      </p>
    </div>
    <div className="shrink-0">
      {alwaysOn ? (
        <div className="opacity-50 pointer-events-none">
          <ToggleSwitch checked={true} onChange={() => {}} />
        </div>
      ) : (
        <ToggleSwitch checked={checked} onChange={onChange} />
      )}
    </div>
  </div>
);

const ToggleSwitch = ({ checked, onChange }) => (
  <label className="relative inline-flex items-center cursor-pointer">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="sr-only peer"
    />
    <div
      className="w-10 h-5 rounded-none transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-none after:h-4 after:w-4 after:transition-transform peer-checked:after:translate-x-5"
      style={{
        backgroundColor: checked ? '#0a0a0a' : '#d4d4d8',
      }}
    />
  </label>
);

export default CookieConsentBanner;

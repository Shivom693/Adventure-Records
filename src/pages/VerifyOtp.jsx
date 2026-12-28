import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, RefreshCw, AlertCircle, Mail } from 'lucide-react';
import { verifyOtpCode, resendOtpCode, maskEmail } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import SeoHead from '../components/SeoHead';

const VerifyOtp = () => {
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [maskedUserEmail, setMaskedUserEmail] = useState('');
  const [rawUserEmail, setRawUserEmail] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [cooldown, setCooldown] = useState(60);

  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const { logoutUser, loggingOut } = useAuth();

  // Load session email and demo OTP
  useEffect(() => {
    const sessionData = sessionStorage.getItem('pending_otp_session');
    if (sessionData) {
      try {
        const session = JSON.parse(sessionData);
        setRawUserEmail(session.email);
        setMaskedUserEmail(maskEmail(session.email));
        if (session.otp) {
          setDemoOtp(session.otp);
        }
      } catch (e) {
        setMaskedUserEmail('u***@domain.com');
      }
    } else {
      // Check if user is already logged in & verified
      const currentUser = localStorage.getItem('user');
      if (currentUser) {
        try {
          const u = JSON.parse(currentUser);
          if (u.otpVerified) {
            navigate('/dashboard');
            return;
          }
          setMaskedUserEmail(maskEmail(u.email));
        } catch (e) {
          navigate('/login');
          return;
        }
      } else {
        navigate('/login');
        return;
      }
    }

    // Focus first input box
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [navigate]);

  // Cooldown countdown timer (60s)
  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  // Handle single digit input
  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return; // Numeric only

    const newOtp = [...otpDigits];
    newOtp[index] = value.slice(-1);
    setOtpDigits(newOtp);
    setError('');

    // Move to next input box if filled
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are filled
    if (newOtp.every(digit => digit !== '')) {
      handleVerify(newOtp.join(''));
    }
  };

  // Handle Backspace navigation
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Handle Paste (Pasting a 6-digit code)
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pastedData)) {
      const digits = pastedData.split('');
      setOtpDigits(digits);
      setError('');
      digits.forEach((digit, idx) => {
        if (inputRefs.current[idx]) {
          inputRefs.current[idx].value = digit;
        }
      });
      handleVerify(pastedData);
    }
  };

  // Verify OTP submission cleanly against server
  const handleVerify = async (codeToVerify) => {
    const code = (codeToVerify || otpDigits.join('')).trim();
    if (code.length < 6) {
      setError('Please enter all 6 digits of your verification code.');
      return;
    }

    setLoading(true);
    setError('');

    const result = await verifyOtpCode(code);
    setLoading(false);

    if (!result.success) {
      setError(result.error || 'Invalid or expired verification code. Please check and try again.');
      return;
    }

    try {
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const updatedUser = {
        ...currentUser,
        isOtpVerified: true,
        otpVerified: true,
        otpVerifiedAt: new Date().toISOString()
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      window.dispatchEvent(new Event('auth-change'));
    } catch {
      // Ignore storage sync failure if session updated
    }

    setSuccess(true);
    setTimeout(() => {
      navigate('/dashboard');
    }, 800);
  };

  // Auto-fill demo OTP
  const handleAutoFillDemoOtp = () => {
    if (demoOtp && demoOtp.length === 6) {
      const digits = demoOtp.split('');
      setOtpDigits(digits);
      setError('');
      handleVerify(demoOtp);
    }
  };

  // Resend OTP Code to Email
  const handleResend = async () => {
    if (cooldown > 0) return;
    setResending(true);
    setError('');
    setResendSuccess(false);

    const result = await resendOtpCode();
    setResending(false);

    if (result.success) {
      setCooldown(60);
      setResendSuccess(true);
      setOtpDigits(['', '', '', '', '', '']);
      if (result.otp) {
        setDemoOtp(result.otp);
      }
      inputRefs.current[0]?.focus();
      setTimeout(() => setResendSuccess(false), 4000);
    } else {
      setError(result.error);
    }
  };

  // Change Account (use central logout so Firebase + backend + storage are all cleared)
  const handleChangeAccount = async () => {
    if (loggingOut) return;
    await logoutUser({ redirectTo: '/login' });
  };

  return (
    <div className="relative min-h-[85vh] flex items-center justify-center pt-8 pb-20 px-4 sm:px-6 lg:px-8 bg-transparent text-[#0a0a0a] dark:text-zinc-100 font-outfit">

      <SeoHead
        title="Verify Email | Adventure Records"
        description="Verify your email address with a 6-digit code to access your Adventure Records account."
        canonicalUrl="https://adventurerecords.web.app/verify-otp"
        robots="noindex, nofollow"
      />

      <div className="max-w-md w-full minimal-card rounded-none p-8 sm:p-10 bg-white dark:bg-[#141414] border border-black/20 dark:border-white/15 relative space-y-7">

        {/* Brand Logo & Header */}
        <div className="text-center space-y-3">
          <Link to="/" className="inline-block mb-1">
            <img
              src="/logo.png"
              alt="Adventure Records Logo"
              className="h-16 w-auto object-contain mx-auto"
            />
          </Link>

          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#0a0a0a] dark:text-white tracking-tight">
            Verify your email
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            We&apos;ve sent a 6-digit verification code to
          </p>
          <p className="editorial-tag font-mono mx-auto">
            {maskedUserEmail}
          </p>
        </div>

        {/* Resend success notice */}
        {resendSuccess && (
          <div className="p-3 rounded-none bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs text-center flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>A new verification code has been sent to your email.</span>
          </div>
        )}

        {/* Success State Overlay */}
        {success ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-none bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">Email verified</h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Redirecting to your Artist Dashboard...</p>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); handleVerify(); }} className="space-y-6">

            {/* 6 Digit Input Boxes */}
            <div className="flex items-center justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (inputRefs.current[idx] = el)}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  disabled={loading}
                  className="w-11 h-[52px] sm:w-12 sm:h-14 bg-zinc-50 dark:bg-white/5 border border-black/20 dark:border-white/15 focus:border-black dark:focus:border-white text-center text-xl font-heading font-bold text-[#0a0a0a] dark:text-white rounded-none focus:outline-none transition-colors disabled:opacity-50"
                />
              ))}
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 rounded-none bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Verify Code Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-sm"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Verifying...
                </>
              ) : (
                <>
                  Verify Code
                </>
              )}
            </button>

            {/* Resend Code & Timer */}
            <div className="pt-2 text-center space-y-3 text-xs border-t border-black/15 dark:border-white/15">
              <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                <span>Didn&apos;t receive code?</span>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={cooldown > 0 || resending}
                  className="font-semibold text-[#0a0a0a] dark:text-white hover:underline disabled:text-zinc-500 disabled:no-underline"
                >
                  {resending ? 'Sending to email...' : cooldown > 0 ? `Resend in 00:${cooldown < 10 ? '0' : ''}${cooldown}` : 'Resend Code to Email'}
                </button>
              </div>

              {/* Change Account Link */}
              <div>
                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={handleChangeAccount}
                  className="text-zinc-500 hover:text-black dark:hover:text-zinc-300 transition-colors text-[11px] disabled:opacity-50"
                >
                  {loggingOut ? 'Logging out...' : 'Change account / Log out'}
                </button>
              </div>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

export default VerifyOtp;

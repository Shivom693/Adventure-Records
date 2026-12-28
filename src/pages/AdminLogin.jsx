import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, AlertCircle, RefreshCw, Key, Eye, EyeOff, CheckCircle2, Wifi } from 'lucide-react';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import SeoHead from '../components/SeoHead';

// Fetch with a custom timeout (ms)
const fetchWithTimeout = (url, options, timeoutMs = 25000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
};

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('Authenticating...');
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { user, isAuthenticated, authLoading } = useAuth();

  // Generate a random 6 character text Captcha code
  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated && user?.role === 'Admin') {
      navigate('/admin', { replace: true });
    }
  }, [authLoading, isAuthenticated, user, navigate]);

  // Admin Login — connects directly to Vercel backend
  const handleAdminCredentialsSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // 1. Verify captcha
    if (captchaInput !== captchaCode) {
      setError('CAPTCHA verification failed. Please try again.');
      generateCaptcha();
      setCaptchaInput('');
      return;
    }

    // 2. Basic client-side validation
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }

    setLoading(true);
    setLoadingMsg('Authenticating...');

    const backendUrl = API_URL || 'https://adventure-records-backend.vercel.app';

    try {
      // Send credentials to dedicated Admin-only authentication endpoint
      const response = await fetchWithTimeout(
        `${backendUrl}/api/auth/admin-login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password: password.trim()
          })
        },
        25000
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Invalid admin credentials. Access denied.');
        generateCaptcha();
        setCaptchaInput('');
        return;
      }

      // Enforce Admin role on client (server validates role inside signed JWT too)
      if (!data.user || data.user.role !== 'Admin') {
        setError('Unauthorized. Access restricted to authorized platform administrators only.');
        generateCaptcha();
        setCaptchaInput('');
        return;
      }

      // Store JWT token and user info
      const userResponse = { ...data.user };
      delete userResponse.password;
      delete userResponse.otpCode;
      delete userResponse.resetOtpCode;

      localStorage.setItem('token', data.token);
      localStorage.setItem('tokenSource', 'backend');
      localStorage.setItem('authMode', 'backend');
      localStorage.setItem('user', JSON.stringify(userResponse));
      window.dispatchEvent(new Event('auth-change'));

      setSuccess('Access granted. Opening admin panel...');
      setTimeout(() => navigate('/admin', { replace: true }), 400);

    } catch (err) {
      if (err.name === 'AbortError') {
        setError('Server took too long to respond. Try again in 30 seconds while it wakes up.');
      } else {
        setError('Could not reach the authentication server. Check your internet connection.');
      }
      generateCaptcha();
      setCaptchaInput('');
    } finally {
      setLoading(false);
      setLoadingMsg('Authenticating...');
    }
  };

  return (
    <div className="relative pt-20 flex items-center justify-center min-h-[calc(100vh-80px)] overflow-hidden bg-transparent">

      <SeoHead
        title="Admin Login | Adventure Records"
        description="Restricted administrator login portal for Adventure Records."
        canonicalUrl="https://adventurerecords.web.app/admin-login"
        robots="noindex, nofollow"
      />

      <div className="w-full max-w-md px-4 py-8 z-10">
        <div className="minimal-card rounded-none p-8 sm:p-10 bg-white dark:bg-[#141414] border border-black/20 dark:border-white/20 relative">

          <div className="text-center mb-8">
            <img
              src="/logo.png"
              alt="Adventure Records Logo"
              className="h-14 w-auto object-contain mx-auto mb-4"
            />
            <ShieldCheck className="w-5 h-5 mx-auto text-[#0a0a0a] dark:text-white mb-2" />
            <h2 className="font-heading font-extrabold text-xl text-[#0a0a0a] dark:text-white">Owner Portal</h2>
            <p className="editorial-eyebrow justify-center mt-1">
              01 / Secure Admin Gate
            </p>
          </div>

          {error && (
            <div className="p-4 mb-6 rounded-none bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-start gap-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-4 mb-6 rounded-none bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* Server waking up indicator */}
          {loading && loadingMsg.includes('waking') && (
            <div className="p-3 mb-4 rounded-none bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs flex items-center gap-3">
              <Wifi className="w-4 h-4 shrink-0" />
              <span>Server is starting up. First login can take up to 30 seconds.</span>
            </div>
          )}

          {/* Admin Credentials Form — validated server-side */}
          <form onSubmit={handleAdminCredentialsSubmit} className="space-y-5">

            {/* Email */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest">
                Admin ID / Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@adventurerecords.com"
                  className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none pl-12 pr-4 py-3.5 text-sm text-[#0a0a0a] dark:text-white placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest">
                Security Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none pl-12 pr-12 py-3.5 text-sm text-[#0a0a0a] dark:text-white placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-black dark:hover:text-white transition-colors"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* CAPTCHA */}
            <div className="space-y-3 pt-2 border-t border-black/10 dark:border-white/10">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest">
                  Bot Protection Check
                </label>
                <button
                  type="button"
                  onClick={generateCaptcha}
                  className="editorial-icon-btn"
                  title="Reload CAPTCHA"
                  aria-label="Reload CAPTCHA"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                {/* Visual Captcha Box */}
                <div className="w-1/2 h-11 bg-zinc-900 rounded-none border border-black/20 dark:border-white/15 flex items-center justify-center font-mono font-bold tracking-widest text-white text-base select-none relative overflow-hidden">
                  <div className="absolute inset-0 bg-transparent opacity-30 select-none pointer-events-none text-zinc-600 line-through decoration-double tracking-tighter">//////////////////////</div>
                  <span className="skew-x-12 rotate-3 text-white">{captchaCode}</span>
                </div>

                {/* Input box */}
                <input
                  type="text"
                  required
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  placeholder="Enter Code"
                  className="w-1/2 bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none px-4 py-3 text-sm text-[#0a0a0a] dark:text-white focus:outline-none focus:border-black dark:focus:border-white text-center font-mono transition-colors"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-sm tracking-wide cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{loadingMsg}</span>
                </>
              ) : (
                <>
                  <Key className="w-4 h-4" /> Authenticate &amp; Access
                </>
              )}
            </button>

          </form>

        </div>
      </div>

    </div>
  );
};

export default AdminLogin;

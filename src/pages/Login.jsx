import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, AlertCircle, RefreshCw, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import SeoHead from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { user, login, loginWithGoogle, isAuthenticated, authLoading, mapFirebaseAuthError } = useAuth();
  const navigate = useNavigate();

  // If user is already authenticated, redirect automatically
  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      if (user.role === 'Admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, authLoading, user, navigate]);

  // Email + Password Login Handler
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setError('');
    setLoading(true);

    const cleanEmail = email.toLowerCase().trim();

    try {
      // Primary: Authenticate via Firebase Auth with local persistence
      const profile = await login(cleanEmail, password);

      // Secondary: Try syncing with backend server if online
      try {
        const backendUrl = API_URL || import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const response = await fetch(`${backendUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email: cleanEmail, password })
        });
        if (response.ok && localStorage.getItem('user')) {
          const data = await response.json();
          if (data.token) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('tokenSource', 'backend');
            localStorage.setItem('authMode', 'firebase');
          }
        }
      } catch (backendErr) {
        // Backend offline fallback - Firebase session is active
      }

      if (profile?.role === 'Admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  // Google OAuth Login Handler
  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      const profile = await loginWithGoogle();

      if (profile?.role === 'Admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[85vh] flex items-center justify-center pt-8 pb-20 px-4 sm:px-6 lg:px-8 bg-transparent text-[#0a0a0a] dark:text-zinc-100 font-outfit">

      <SeoHead
        title="Log In | Adventure Records"
        description="Sign in to your Adventure Records artist dashboard to manage tracks, analytics, and royalty payouts."
        canonicalUrl="https://adventurerecords.web.app/login"
        robots="noindex, nofollow"
      />

      <div className="max-w-md w-full minimal-card rounded-none p-8 sm:p-10 bg-white dark:bg-[#141414] border border-black/20 dark:border-white/15 space-y-8 relative">

        {/* Brand Logo & Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center mb-1">
            <BrandLogo variant="auth" />
          </div>

          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#0a0a0a] dark:text-white tracking-tight">
            Log in
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Access your tracks, stats, and royalty payouts.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-none bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-6">

          {/* Google Sign In */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="btn-secondary w-full text-xs cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-6.887 4.114-4.68 0-8.46-3.87-8.46-8.514 0-4.644 3.78-8.514 8.46-8.514 2.428 0 4.103.951 5.03 1.802l3.076-3.076C18.285.926 15.547 0 12.24 0 5.58 0 0 5.485 0 12.285S5.58 24.57 12.24 24.57c6.643 0 11.237-4.671 11.237-11.43 0-.759-.09-1.346-.225-1.855H12.24z" />
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-black/15 dark:border-white/15"></div>
            <span className="bg-white dark:bg-[#141414] px-3 text-[10px] uppercase font-bold tracking-widest text-zinc-500 absolute">OR</span>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleEmailLogin} className="space-y-4">

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none px-4 py-3.5 pl-11 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                />
                <Mail className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">Password</label>
                <Link to="/forgot-password" className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none px-4 py-3.5 pl-11 pr-11 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                />
                <Lock className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-black dark:hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-sm cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" /> Log in
                </>
              )}
            </button>

          </form>

          {/* Footer Link */}
          <div className="text-center pt-2 text-xs text-zinc-600 dark:text-zinc-400 space-y-2">
            <div>
              Don&apos;t have an artist account?{' '}
              <Link to="/signup" className="text-[#0a0a0a] dark:text-white font-semibold underline">
                Create an account
              </Link>
            </div>
            <div className="pt-2 border-t border-black/10 dark:border-white/10 flex justify-center">
              <Link to="/admin-login" className="editorial-tag editorial-tag-danger">
                <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.75} /> Admin Console Portal
              </Link>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Login;

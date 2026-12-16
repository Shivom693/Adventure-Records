import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, AlertCircle, RefreshCw, Eye, EyeOff } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import SeoHead from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { signup, loginWithGoogle, isAuthenticated, user, authLoading, mapFirebaseAuthError } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, authLoading, user, navigate]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    setError('');
  };

  // Password strength logic (min 8 chars, upper, lower, number, special char)
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: 'Empty', color: 'bg-zinc-800', width: 'w-0' };
    
    let checks = {
      length: pwd.length >= 8,
      upper: /[A-Z]/.test(pwd),
      lower: /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[^A-Za-z0-9]/.test(pwd)
    };

    const passed = Object.values(checks).filter(Boolean).length;

    switch (passed) {
      case 1:
      case 2:
        return { score: 1, label: 'Weak', color: 'bg-red-500', width: 'w-1/4' };
      case 3:
        return { score: 2, label: 'Fair', color: 'bg-amber-500', width: 'w-2/4' };
      case 4:
        return { score: 3, label: 'Strong', color: 'bg-zinc-700 dark:bg-zinc-300', width: 'w-3/4' };
      case 5:
        return { score: 4, label: 'Strong', color: 'bg-emerald-500', width: 'w-full' };
      default:
        return { score: 0, label: 'Empty', color: 'bg-zinc-800', width: 'w-0' };
    }
  };

  const strength = getPasswordStrength(formData.password);

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Please enter your Full Name.');
      return;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      let registeredEmail = formData.email.toLowerCase().trim();
      let displayName = formData.name.trim();

      await signup(registeredEmail, formData.password, displayName);

      navigate('/dashboard');
    } catch (err) {
      console.error("Signup Error:", err);
      setError(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  // Google OAuth Sign-Up / Sign-In Handler
  const handleGoogleSignup = async () => {
    setError('');
    setLoading(true);
    try {
      const profile = await loginWithGoogle();
      if (profile?.role === 'Admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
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
        title="Sign Up | Adventure Records"
        description="Create an Adventure Records account to distribute songs to 150+ platforms and keep 100% of your royalties."
        canonicalUrl="https://adventurerecords.web.app/signup"
        robots="noindex, nofollow"
      />

      <div className="max-w-md w-full minimal-card rounded-none p-8 sm:p-10 bg-white dark:bg-[#141414] border border-black/20 dark:border-white/15 space-y-8 relative">

        {/* Brand Logo & Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center mb-1">
            <BrandLogo variant="auth" />
          </div>

          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#0a0a0a] dark:text-white tracking-tight">
            Create an account
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Set up your artist account to upload songs and track royalties.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-none bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-6">
          {/* Google Sign Up */}
          <button
            type="button"
            onClick={handleGoogleSignup}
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

        <form onSubmit={handleSignupSubmit} className="space-y-4">

          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Full Name</label>
            <div className="relative">
              <input
                type="text"
                required
                id="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Your full name"
                className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none px-4 py-3.5 pl-11 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
              />
              <User className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                id="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="name@domain.com"
                className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none px-4 py-3.5 pl-11 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
              />
              <Mail className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                id="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Minimum 8 characters"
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

            {/* Password Strength Meter */}
            {formData.password && (
              <div className="space-y-1 mt-2">
                <div className="flex justify-between items-center text-[10px] text-zinc-600 dark:text-zinc-400 font-medium">
                  <span>Password Strength</span>
                  <span className="font-bold text-[#0a0a0a] dark:text-white">{strength.label}</span>
                </div>
                <div className="w-full h-1 bg-black/10 dark:bg-white/10 rounded-none overflow-hidden">
                  <div className={`h-full ${strength.color} ${strength.width} transition-all duration-300`} />
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Confirm Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                id="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder="Re-enter password"
                className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none px-4 py-3.5 pl-11 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
              />
              <Lock className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-sm"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Creating account...
                </>
              ) : (
                'Create account'
              )}
            </button>
          </div>

        </form>

        {/* Footer Link */}
        <div className="text-center pt-2 text-xs text-zinc-600 dark:text-zinc-400">
          Already have an account?{' '}
          <Link to="/login" className="text-[#0a0a0a] dark:text-white font-semibold underline">
            Log in
          </Link>
        </div>

        </div>

      </div>
    </div>
  );
};

export default Signup;

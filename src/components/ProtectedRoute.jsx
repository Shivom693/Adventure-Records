import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ADMIN_EMAIL } from '../config';

const FullPageSpinner = () => (
  <div className="pt-32 flex flex-col items-center justify-center min-h-[70vh] text-zinc-900 dark:text-zinc-100 font-outfit">
    <Loader2 className="w-7 h-7 animate-spin text-black dark:text-white" />
  </div>
);

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const location = useLocation();
  const { user, authLoading, loggingOut, isAuthenticated } = useAuth();

  // Defeat browser back-forward cache (bfcache) on protected routes
  useEffect(() => {
    const handlePageShow = (event) => {
      if (event.persisted) {
        window.location.replace(adminOnly ? '/admin-login' : '/login');
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [adminOnly]);

  // 1. Wait until auth resolves or logout finishes (prevents flash of protected UI)
  if (authLoading || loggingOut) {
    return <FullPageSpinner />;
  }

  // 2. Trust AuthContext state only (never fall back to raw localStorage)
  if (!isAuthenticated || !user) {
    return <Navigate to={adminOnly ? '/admin-login' : '/login'} state={{ from: location }} replace />;
  }

  // 3. Admin Route Check
  if (adminOnly && user.role !== 'Admin' && user.email?.toLowerCase().trim() !== ADMIN_EMAIL) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;

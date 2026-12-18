import React from 'react';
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
  const { user, authLoading, isAuthenticated } = useAuth();

  // Read fallback only if backed by a backend session token while AuthContext initializes
  let activeUser = user;
  if (!activeUser) {
    try {
      const raw = localStorage.getItem('user');
      const token = localStorage.getItem('token');
      const tokenSource = localStorage.getItem('tokenSource');
      if (raw && token && tokenSource === 'backend' && !token.startsWith('token_')) {
        activeUser = JSON.parse(raw);
      }
    } catch {
      activeUser = null;
    }
  }

  const isUserAuthenticated = isAuthenticated || Boolean(activeUser);

  // 1. Wait until auth finishes restoring persistent state (if no user in memory or storage)
  if (authLoading && !activeUser) {
    return <FullPageSpinner />;
  }

  // 2. Not authenticated -> Redirect to /admin-login (if adminOnly) or /login
  if (!isUserAuthenticated || !activeUser) {
    return <Navigate to={adminOnly ? "/admin-login" : "/login"} state={{ from: location }} replace />;
  }

  // 3. Admin Route Check (allow role Admin or owner email)
  if (adminOnly && activeUser?.role !== 'Admin' && activeUser?.email?.toLowerCase().trim() !== ADMIN_EMAIL) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;

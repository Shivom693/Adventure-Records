import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert, LayoutDashboard, LogOut, X, Menu, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { name: 'Distribution', path: '/distribution' },
  { name: 'Pricing', path: '/pricing' },
  { name: 'Artists', path: '/artists' },
  { name: 'Resources', path: '/resources' },
  { name: 'About', path: '/about' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logoutUser, loggingOut, logoutError } = useAuth();
  const location = useLocation();

  /* ── Scroll-shrink detection ── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── Close drawer on route change ── */
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  /* ── Lock body scroll while drawer is open ── */
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setIsOpen(false);
    await logoutUser({ redirectTo: '/login' });
  };

  const isActive = (path) => {
    if (path === '/distribution') {
      return location.pathname === '/distribution' || location.pathname === '/features';
    }
    return location.pathname === path;
  };

  /* ── Drawer animation variants ── */
  const drawerVariants = {
    hidden:  { x: '100%', opacity: 0 },
    visible: { x: 0, opacity: 1, transition: { duration: 0.2, ease: 'easeOut' } },
    exit:    { x: '100%', opacity: 0, transition: { duration: 0.18, ease: 'easeIn' } },
  };

  const backdropVariants = {
    hidden:  { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.18 } },
    exit:    { opacity: 0, transition: { duration: 0.18 } },
  };

  const linkItemVariants = {
    hidden:  { opacity: 0, x: 16 },
    visible: (i) => ({
      opacity: 1, x: 0,
      transition: { delay: 0.04 + i * 0.04, duration: 0.2 }
    }),
  };

  return (
    <>
      {/* ── Main Nav Bar ── */}
      <motion.nav
        aria-label="Main Navigation"
        animate={{
          height: scrolled ? 64 : 76,
        }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="sticky top-0 left-0 w-full z-50 border-b border-black/15 dark:border-white/15"
        style={{ backgroundColor: 'var(--bg-nav)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">

          {/* LEFT: Logo */}
          <BrandLogo variant="navbar" />

          {/* CENTER: Desktop nav links */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-6" role="menubar">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  role="menuitem"
                  aria-current={active ? 'page' : undefined}
                  className="relative py-1.5 font-outfit text-sm font-semibold tracking-wide transition-colors duration-200 text-[#0a0a0a] dark:text-white hover:text-black/70 dark:hover:text-white/70 group"
                >
                  {link.name}

                  {/* Active underline */}
                  <motion.span
                    className="absolute bottom-0 left-0 h-[2px] bg-black dark:bg-white rounded-none"
                    initial={false}
                    animate={{ width: active ? '100%' : '0%', opacity: active ? 1 : 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                  />

                  {/* Hover underline (only when not active) */}
                  {!active && (
                    <span className="absolute bottom-0 left-0 h-[2px] bg-black/30 dark:bg-white/30 rounded-none w-0 group-hover:w-full transition-all duration-200" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* RIGHT: Desktop actions */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <ThemeToggle />
            {user ? (
              <div className="flex items-center gap-2.5">
                {user.role === 'Admin' && (
                  <Link
                    to="/admin"
                    className="editorial-tag editorial-tag-danger"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Admin
                  </Link>
                )}

                <Link
                  to="/dashboard"
                  className="btn-primary text-xs uppercase tracking-wider"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Dashboard
                </Link>

                <div className="editorial-tag">
                  <div className="w-5 h-5 rounded-full bg-black dark:bg-white text-white dark:text-black font-bold text-[10px] flex items-center justify-center uppercase">
                    {user.artistName ? user.artistName.charAt(0) : user.email.charAt(0)}
                  </div>
                  <span className="max-w-[100px] truncate normal-case tracking-normal font-medium text-xs">
                    {user.artistName || 'Artist'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="editorial-icon-btn hover:border-red-500/40 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  title={loggingOut ? 'Logging out...' : 'Log out'}
                  aria-label={loggingOut ? 'Logging out' : 'Log out'}
                >
                  {loggingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn-secondary font-outfit text-sm"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="btn-primary font-outfit text-sm"
                >
                  Start distributing
                </Link>
              </>
            )}
          </div>

          {/* MOBILE & TABLET: Theme + Dashboard shortcut + Hamburger */}
          <div className="lg:hidden flex items-center gap-2">
            <ThemeToggle />
            {user && (
              <Link
                to="/dashboard"
                aria-label="User Dashboard"
                className="editorial-icon-btn"
              >
                <LayoutDashboard className="w-4 h-4" />
              </Link>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-label="Toggle Mobile Navigation Menu"
              className="editorial-icon-btn focus:outline-none"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </motion.nav>

      {logoutError && (
        <div
          role="alert"
          className="fixed top-[72px] right-4 z-[9998] px-4 py-2.5 border border-red-500/40 bg-white dark:bg-[#141414] text-red-600 dark:text-red-400 text-xs font-semibold"
        >
          {logoutError}
        </div>
      )}

      {/* ── Mobile Drawer Portal ── */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="drawer-backdrop"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 z-[9995] lg:hidden"
              style={{ background: 'rgba(0,0,0,0.5)' }}
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            {/* Drawer panel (slides in from right) */}
            <motion.aside
              key="drawer-panel"
              variants={drawerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed top-0 right-0 bottom-0 z-[9996] w-[80vw] max-w-[320px] lg:hidden flex flex-col"
              style={{
                background: 'var(--bg-nav)',
                borderLeft: '1px solid var(--border-default)',
              }}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation Menu"
            >
              {/* Drawer header */}
              <div
                className="flex items-center justify-between px-5 py-4 shrink-0"
                style={{ borderBottom: '1px solid var(--border-subtle)' }}
              >
                <BrandLogo variant="navbar" />
                <button
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Navigation Menu"
                  className="editorial-icon-btn"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Nav links */}
              <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
                {navLinks.map((link, i) => {
                  const active = isActive(link.path);
                  return (
                    <motion.div
                      key={link.name}
                      custom={i}
                      variants={linkItemVariants}
                      initial="hidden"
                      animate="visible"
                    >
                      <Link
                        to={link.path}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center justify-between px-4 py-3.5 rounded-none font-outfit text-base font-semibold border-b border-black/10 dark:border-white/10 transition-colors duration-150 ${
                          active
                            ? 'text-[#0a0a0a] dark:text-white border-l-2 border-l-black dark:border-l-white'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-[#0a0a0a] dark:hover:text-white'
                        }`}
                      >
                        <span>{link.name}</span>
                        {active && (
                          <span className="editorial-tag">Current</span>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              {/* Drawer footer: auth actions */}
              <div
                className="px-4 pb-8 pt-4 space-y-3 shrink-0"
                style={{ borderTop: '1px solid var(--border-subtle)' }}
              >
                {user ? (
                  <>
                    {user.role === 'Admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setIsOpen(false)}
                        className="btn-secondary w-full !border-red-500/40 !text-red-600 text-xs uppercase tracking-wider"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        Admin Control Panel
                      </Link>
                    )}

                    <div className="flex items-center gap-3 px-4 py-2.5 border border-black/15 dark:border-white/15">
                      <div className="w-9 h-9 rounded-full bg-black dark:bg-white text-white dark:text-black font-bold flex items-center justify-center uppercase text-sm">
                        {user.artistName ? user.artistName.charAt(0) : user.email.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0a0a0a] dark:text-white truncate">
                          {user.artistName || 'Artist'}
                        </p>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400 truncate">{user.email}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={loggingOut}
                      onClick={handleLogout}
                      className="btn-secondary w-full !border-red-500/40 !text-red-600 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loggingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                      {loggingOut ? 'Logging out...' : 'Log out'}
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to="/login"
                      onClick={() => setIsOpen(false)}
                      className="btn-secondary w-full text-sm"
                    >
                      Log in
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setIsOpen(false)}
                      className="btn-primary w-full text-sm"
                    >
                      Sign up
                    </Link>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;

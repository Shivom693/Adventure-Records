import React, { useEffect, lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CookieConsentProvider } from './context/CookieConsentContext';
import { OfferProvider } from './context/OfferContext';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import OfferBanner from './components/OfferBanner';
import OfferTermsModal from './components/OfferTermsModal';
import Footer from './components/Footer';
import DotGridBackground from './components/DotGridBackground';
import Chatbot from './components/Chatbot';
import CookieConsentBanner from './components/CookieConsentBanner';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary';
import SeoHead from './components/SeoHead';

// Immediate Load for Instant Home Page Rendering
import Home from './pages/Home';

// Lazy Loaded Route Chunks (Optimizes initial load time from O(N) pages down to O(1))
const Features = lazy(() => import('./pages/Features'));
const Pricing = lazy(() => import('./pages/Pricing'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Artists = lazy(() => import('./pages/Artists'));
const Labels = lazy(() => import('./pages/Labels'));
const Resources = lazy(() => import('./pages/Resources'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const VerifyOtp = lazy(() => import('./pages/VerifyOtp'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const SecuritySettings = lazy(() => import('./pages/SecuritySettings'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const UploadRelease = lazy(() => import('./pages/UploadRelease'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const Terms = lazy(() => import('./pages/Terms'));
const Privacy = lazy(() => import('./pages/Privacy'));
const IsrcRules = lazy(() => import('./pages/IsrcRules'));
const CopyrightPolicy = lazy(() => import('./pages/CopyrightPolicy'));
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'));
const ContentPolicy = lazy(() => import('./pages/ContentPolicy'));

// SEO & Content Optimization Pages Lazy Loaded
const FreeMusicDistribution = lazy(() => import('./pages/FreeMusicDistribution'));
const MusicDistribution = lazy(() => import('./pages/MusicDistribution'));
const ArtistDistributionGuide = lazy(() => import('./pages/ArtistDistributionGuide'));
const IndiaDistributionGuide = lazy(() => import('./pages/IndiaDistributionGuide'));
const SingleDistribution = lazy(() => import('./pages/SingleDistribution'));
const EpDistribution = lazy(() => import('./pages/EpDistribution'));
const AlbumDistribution = lazy(() => import('./pages/AlbumDistribution'));
const IsrcGuide = lazy(() => import('./pages/IsrcGuide'));
const UpcGuide = lazy(() => import('./pages/UpcGuide'));
const CopyrightGuide = lazy(() => import('./pages/CopyrightGuide'));

// Deferred client-only offer modal (excluded from LCP & initial bundle)
const NewYearOfferModal = lazy(() => import('./components/NewYearOfferModal'));

// High Performance Lightweight Fallback Loader
const PageLoader = () => (
  <div className="pt-32 flex flex-col items-center justify-center min-h-[400px] text-zinc-900 dark:text-zinc-100 font-outfit">
    <Loader2 className="w-6 h-6 animate-spin text-zinc-900 dark:text-white" />
  </div>
);

function App() {
  useEffect(() => {
    const handleContextMenu = (event) => {
      event.preventDefault();
    };

    document.addEventListener('contextmenu', handleContextMenu);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  return (
    <ThemeProvider>
    <AuthProvider>
    <OfferProvider>
    <CookieConsentProvider>
    <Router>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen relative bg-transparent font-outfit">
        
        {/* Fixed Viewport-Locked Interactive Dot-Grid Background */}
        <DotGridBackground />

        {/* New Year 2027 Promotional Offer Banner (server-driven, auto-hides when ended) */}
        <OfferBanner />

        {/* Global Navigation Header */}
        <Navbar />

        {/* Main Routed Content with Accessibility Landmark & Suspense Fallback */}
        <main id="main-content" tabIndex={-1} className="relative z-10 flex-grow outline-none bg-transparent">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>

            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/features" element={<Features />} />
              <Route path="/distribution" element={<Features />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/artists" element={<Artists />} />
              <Route path="/labels" element={<Labels />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              
              {/* Public SEO & Content Optimization Routes */}
              <Route path="/free-music-distribution" element={<FreeMusicDistribution />} />
              <Route path="/music-distribution" element={<MusicDistribution />} />
              <Route path="/music-distribution-for-artists" element={<ArtistDistributionGuide />} />
              <Route path="/music-distribution-india" element={<IndiaDistributionGuide />} />
              <Route path="/single-distribution" element={<SingleDistribution />} />
              <Route path="/ep-distribution" element={<EpDistribution />} />
              <Route path="/album-distribution" element={<AlbumDistribution />} />
              <Route path="/isrc" element={<IsrcGuide />} />
              <Route path="/upc" element={<UpcGuide />} />
              <Route path="/copyright" element={<CopyrightGuide />} />
              
              {/* Legal Routes */}
              <Route path="/terms" element={<Terms />} />
              <Route path="/terms-of-use" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/privacy-policy" element={<Privacy />} />
              <Route path="/upc-isrc-rules" element={<IsrcRules />} />
              <Route path="/isrc-rules" element={<IsrcRules />} />
              <Route path="/upc-rules" element={<IsrcRules />} />
              <Route
                path="/copyright-policy"
                element={
                  <>
                    <SeoHead
                      title="Copyright Policy | Adventure Records"
                      description="Copyright ownership, licensing, sample clearance, and infringement takedown policy for Adventure Records."
                      canonicalUrl="https://adventurerecords.web.app/copyright-policy"
                    />
                    <CopyrightPolicy />
                  </>
                }
              />
              <Route
                path="/refund-policy"
                element={
                  <>
                    <SeoHead
                      title="Refund Policy | Adventure Records"
                      description="Refund eligibility, duplicate charge resolution, and release submission payment terms at Adventure Records."
                      canonicalUrl="https://adventurerecords.web.app/refund-policy"
                    />
                    <RefundPolicy />
                  </>
                }
              />
              <Route
                path="/content-policy"
                element={
                  <>
                    <SeoHead
                      title="Content Policy | Adventure Records"
                      description="Acceptable and prohibited music, metadata, artwork, and streaming guidelines for Adventure Records releases."
                      canonicalUrl="https://adventurerecords.web.app/content-policy"
                    />
                    <ContentPolicy />
                  </>
                }
              />

              {/* Auth & Verification Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/verify-otp" element={<VerifyOtp />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              
              {/* Admin Login Gate */}
              <Route path="/admin-login" element={<AdminLogin />} />
              
              {/* Protected SaaS Dashboards & Music Upload UI */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <SeoHead
                      title="Artist Dashboard | Adventure Records"
                      description="Manage your releases, streams, and royalty payouts on Adventure Records."
                      canonicalUrl="https://adventurerecords.web.app/dashboard"
                      robots="noindex, nofollow"
                    />
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/upload" 
                element={
                  <ProtectedRoute>
                    <SeoHead
                      title="Upload Release | Adventure Records"
                      description="Submit a new Single, EP, or Album for distribution on Adventure Records."
                      canonicalUrl="https://adventurerecords.web.app/upload"
                      robots="noindex, nofollow"
                    />
                    <UploadRelease />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/settings/security" 
                element={
                  <ProtectedRoute>
                    <SeoHead
                      title="Security Settings | Adventure Records"
                      description="Manage password, two-factor verification, and active sessions for your Adventure Records account."
                      canonicalUrl="https://adventurerecords.web.app/settings/security"
                      robots="noindex, nofollow"
                    />
                    <SecuritySettings />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute adminOnly={true}>
                    <SeoHead
                      title="Admin Panel | Adventure Records"
                      description="Restricted administration console for Adventure Records."
                      canonicalUrl="https://adventurerecords.web.app/admin"
                      robots="noindex, nofollow"
                    />
                    <AdminPanel />
                  </ProtectedRoute>
                } 
              />
              
              {/* Fallback redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          </ErrorBoundary>
        </main>

        {/* Global Floating AI Assistant */}
        <Chatbot />

        {/* Global Footer */}
        <Footer />

        {/* Global Cookie Consent System */}
        <CookieConsentBanner />

        {/* Global Offer Terms Modal */}
        <OfferTermsModal />

        {/* Deferred First-Visit New Year Offer Modal (client-side only, never prerendered) */}
        <Suspense fallback={null}>
          <NewYearOfferModal />
        </Suspense>

      </div>
    </Router>
    </CookieConsentProvider>
    </OfferProvider>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;


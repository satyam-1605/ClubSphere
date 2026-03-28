import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Lenis from 'lenis'
import ProtectedRoute, { AuthProvider } from './context/AuthContext';
import { NotificationProvider, useNotification } from './context/NotificationContext';
import ChatBot from './components/ChatBot';
import './index.css';

// Lazy loaded page components
const Landing = React.lazy(() => import('./pages/Landing'));
const Login = React.lazy(() => import('./pages/Auth/Login'));
const Register = React.lazy(() => import('./pages/Auth/Register'));
const ForgotPassword = React.lazy(() => import('./pages/Auth/ForgotPassword'));
const ResetPassword = React.lazy(() => import('./pages/Auth/ResetPassword'));
const VerifyEmail = React.lazy(() => import('./pages/Auth/VerifyEmail'));
const ClubListing = React.lazy(() => import('./pages/ClubListing'));
const ClubDetail = React.lazy(() => import('./pages/ClubDetail'));
const EventListing = React.lazy(() => import('./pages/EventListing'));
const EventDetail = React.lazy(() => import('./pages/EventDetail'));
const Search = React.lazy(() => import('./pages/Search'));
const About = React.lazy(() => import('./pages/About'));

const StudentDashboard = React.lazy(() => import('./pages/StudentDashboard'));
const ClubAdminDashboard = React.lazy(() => import('./pages/ClubAdminDashboard'));
const SuperAdminPanel = React.lazy(() => import('./pages/SuperAdminPanel'));
const Notifications = React.lazy(() => import('./pages/Notifications'));

// Suspense Fallback
const FullScreenLoader = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-[#0A0A0F] text-white">
    <div className="relative">
      <span className="text-2xl font-bold font-clash bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-cyan-400">
        ClubSphere
      </span>
      <div className="mt-6 flex justify-center">
        <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
      </div>
    </div>
  </div>
);

// AppContent handles route-level side effects inside Router context
const AppContent = () => {
  const location = useLocation();
  const { addNotification } = useNotification();

  useEffect(() => {
    const params = new URLSearchParams(location.search);

    // Check for auth failure from OAuth redirects on app load or navigation
    if (params.get('error') === 'auth_failed') {
      addNotification('Authentication failed. Please try again.', 'error');
    }

    // Check for successful OAuth login specifically on dashboard
    if (location.pathname === '/dashboard') {
      if (params.get('oauth') === 'success') {
        addNotification('Successfully logged in via OAuth!', 'success');
      }
    }
  }, [location, addNotification]);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <Suspense fallback={<FullScreenLoader />}>
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/clubs" element={<ProtectedRoute><ClubListing /></ProtectedRoute>} />
        <Route path="/clubs/:clubId" element={<ProtectedRoute><ClubDetail /></ProtectedRoute>} />
        <Route path="/events" element={<ProtectedRoute><EventListing /></ProtectedRoute>} />
        <Route path="/events/:eventId" element={<ProtectedRoute><EventDetail /></ProtectedRoute>} />
        <Route path="/search" element={<ProtectedRoute><Search /></ProtectedRoute>} />
        <Route path="/about" element={<About />} />

        {/* PROTECTED ROUTES */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/club-admin"
          element={
            <ProtectedRoute allowedRoles={['club_admin', 'college_admin']}>
              <ClubAdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['college_admin']}>
              <SuperAdminPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />

        {/* CATCH ALL */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

function App() {
  // Initialize Lenis smooth scroll globally on app mount
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <BrowserRouter>
      <NotificationProvider>
        <AuthProvider>
          <AppContent />
          <ChatBot />
        </AuthProvider>
      </NotificationProvider>
    </BrowserRouter>
  );
}

export default App;

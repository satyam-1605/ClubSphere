import React, { useState, Suspense, lazy } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUnreadCount } from '../hooks/useNotifications';
import DashboardLayout from '../components/dashboard/DashboardLayout';

// Lazy-load sections for performance
const OverviewSection = lazy(() => import('../components/dashboard/OverviewSection'));
const MyEventsSection = lazy(() => import('../components/dashboard/MyEventsSection'));
const MyClubsSection = lazy(() => import('../components/dashboard/MyClubsSection'));
const SettingsSection = lazy(() => import('../components/dashboard/SettingsSection'));

const SectionLoader = () => (
  <div className="space-y-4">
    <div className="h-32 rounded-2xl bg-white/[0.04] animate-pulse" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map(i => (
        <div key={i} className="h-24 rounded-xl bg-white/[0.04] animate-pulse" />
      ))}
    </div>
    <div className="h-48 rounded-xl bg-white/[0.04] animate-pulse" />
  </div>
);

export default function StudentDashboard() {
  const [activeSection, setActiveSection] = useState('overview');
  const { isAuthenticated } = useAuth();
  const { count: unreadCount } = useUnreadCount(isAuthenticated);

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewSection onNavigateSettings={() => setActiveSection('settings')} />;
      case 'events':
        return <MyEventsSection />;
      case 'clubs':
        return <MyClubsSection />;
      case 'settings':
        return <SettingsSection onInterestsUpdated={() => setActiveSection('overview')} />;
      default:
        return <OverviewSection onNavigateSettings={() => setActiveSection('settings')} />;
    }
  };

  return (
    <DashboardLayout
      activeSection={activeSection}
      onSectionChange={setActiveSection}
      unreadCount={unreadCount}
    >
      <Suspense fallback={<SectionLoader />}>
        {renderSection()}
      </Suspense>
    </DashboardLayout>
  );
}

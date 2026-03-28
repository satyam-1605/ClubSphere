import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';

const SECTION_TITLES = {
  overview: 'Overview',
  events: 'My Events',
  clubs: 'My Clubs',
  settings: 'Settings',
};

const DashboardLayout = ({ activeSection, onSectionChange, unreadCount, children }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white">
      {/* Grain */}
      <div
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
      />

      <Sidebar
        activeSection={activeSection}
        onSectionChange={onSectionChange}
        unreadCount={unreadCount}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      {/* Main content */}
      <div className="lg:ml-[260px] min-h-screen pb-24 lg:pb-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-[#0A0A0F]/80 backdrop-blur-xl border-b border-white/[0.06]">
          <div className="flex items-center gap-4 px-4 sm:px-8 py-4">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all"
            >
              <Menu size={20} />
            </button>

            {/* Title */}
            <h1 className="text-lg font-semibold text-white font-clash flex-1">
              {SECTION_TITLES[activeSection] || 'Dashboard'}
            </h1>

            {/* Search */}
            <button
              onClick={() => navigate('/search')}
              className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all"
            >
              <Search size={16} />
            </button>

            {/* Notification bell */}
            <button
              onClick={() => navigate('/notifications')}
              className="relative p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all"
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-violet-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Avatar */}
            <div className="w-9 h-9 rounded-full overflow-hidden bg-white/[0.06] ring-2 ring-violet-500/20 cursor-pointer"
              onClick={() => onSectionChange('settings')}
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-violet-400 font-bold text-xs">
                  {user?.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="px-4 sm:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

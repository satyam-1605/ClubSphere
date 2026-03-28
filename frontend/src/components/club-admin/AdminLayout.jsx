import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, AlertTriangle, Clock, Search, Bell } from 'lucide-react';
import { motion } from 'framer-motion';
import AdminSidebar from './AdminSidebar';
import { getCategoryColor } from '../../utils/helpers';

const SECTION_TITLES = {
  overview: 'Overview',
  events: 'Events Management',
  registrations: 'Registrations',
  members: 'Members',
  announcements: 'Announcements',
  settings: 'Club Settings',
  profile: 'My Profile',
};

const AdminLayout = ({ club, activeSection, onSectionChange, allClubs, selectedClubId, onClubChange, children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const cc = getCategoryColor(club?.category);
  const hasMultipleClubs = allClubs && allClubs.length > 1;

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white">
      {/* Grain */}
      <div className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />

      <AdminSidebar
        club={club}
        activeSection={activeSection}
        onSectionChange={onSectionChange}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      <div className="lg:ml-[260px] min-h-screen pb-24 lg:pb-0">
        {/* Status banners */}
        {club?.status === 'pending' && (
          <div className="bg-yellow-500/10 border-b border-yellow-500/20 px-6 py-3 text-center text-sm text-yellow-400">
            <Clock size={14} className="inline mr-2 relative -top-px" />
            Club approval is <strong>pending</strong>. Event creation is disabled until approved.
          </div>
        )}
        {club?.status === 'suspended' && (
          <div className="bg-red-500/10 border-b border-red-500/20 px-6 py-3 text-center text-sm text-red-400">
            <AlertTriangle size={14} className="inline mr-2 relative -top-px" />
            This club is <strong>suspended</strong>. Contact administration.
          </div>
        )}

        {/* Club banner header */}
        <div className="relative h-32 overflow-hidden">
          {club?.bannerUrl && club.bannerUrl.startsWith('http') ? (
            <img src={club.bannerUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${cc.gradient} opacity-20`} />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F]/30 to-[#0A0A0F]" />
        </div>

        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-[#0A0A0F]/80 backdrop-blur-xl border-b border-white/[0.06] -mt-12">
          <div className="flex items-center gap-3 sm:gap-4 px-4 sm:px-8 py-4">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06]">
              <Menu size={20} />
            </button>

            <h1 className="text-lg font-semibold text-white font-clash flex-1 truncate">
              {SECTION_TITLES[activeSection] || 'Dashboard'}
            </h1>

            {/* Club switcher in top bar */}
            {hasMultipleClubs && (
              <select
                value={selectedClubId || ''}
                onChange={(e) => onClubChange?.(e.target.value)}
                className="px-3 py-2 rounded-xl bg-violet-500/10 border border-violet-500/20 text-sm text-violet-400 font-medium outline-none appearance-none cursor-pointer focus:border-violet-500/40 transition-all max-w-[200px] truncate"
              >
                {allClubs.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            )}

            {/* Search */}
            <button
              onClick={() => navigate('/search')}
              className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all"
            >
              <Search size={16} />
            </button>

            {/* Notifications */}
            <button
              onClick={() => navigate('/notifications')}
              className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all"
            >
              <Bell size={16} />
            </button>
          </div>
        </header>

        <main className="px-4 sm:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3, CalendarDays, Users, Megaphone, Settings, LogOut, X, ClipboardList, UserCog
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getCategoryColor, getStatusStyle } from '../../utils/helpers';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'events', label: 'Events', icon: CalendarDays },
  { id: 'registrations', label: 'Registrations', icon: ClipboardList },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'settings', label: 'Club Settings', icon: Settings },
  { id: 'profile', label: 'My Profile', icon: UserCog },
];

const AdminSidebar = ({ club, activeSection, onSectionChange, mobileOpen, onMobileClose }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const cc = getCategoryColor(club?.category);
  const status = getStatusStyle(club?.status);

  const handleNavClick = (id) => {
    onSectionChange(id);
    onMobileClose?.();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 pt-8 pb-4">
        <Link to="/" className="text-lg font-bold font-clash tracking-wide">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-cyan-400">ClubSphere</span>
        </Link>
      </div>

      {/* Club info */}
      <div className="px-5 pb-6">
        <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl overflow-hidden bg-white/[0.06] shrink-0 ring-1 ${cc.ring}`}>
              {club?.logoUrl ? (
                <img src={club.logoUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${cc.gradient} flex items-center justify-center text-white font-bold text-sm`}>
                  {club?.name?.charAt(0)}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{club?.name || 'Club'}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                <span className={`text-[10px] ${status.text} capitalize`}>{club?.status || 'active'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-violet-500/15 text-violet-400 border border-violet-500/20'
                  : 'text-gray-400 hover:bg-white/[0.04] hover:text-white border border-transparent'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-6 pt-4">
        <button
          onClick={async () => { await logout(); navigate('/login'); }}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all border border-transparent hover:border-red-500/20"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block fixed left-0 top-0 bottom-0 w-[260px] bg-[#0A0A0F] border-r border-white/[0.06] z-40">
        {sidebarContent}
      </aside>
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onMobileClose} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="lg:hidden fixed left-0 top-0 bottom-0 w-[260px] bg-[#0A0A0F] border-r border-white/[0.06] z-50">
              <button onClick={onMobileClose} className="absolute top-6 right-4 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06]"><X size={18} /></button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0A0A0F]/90 backdrop-blur-xl border-t border-white/[0.06] z-40 px-2 py-2">
        <div className="flex items-center justify-around">
          {NAV_ITEMS.slice(0, 4).map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => handleNavClick(item.id)} className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg transition-all ${activeSection === item.id ? 'text-violet-400' : 'text-gray-500'}`}>
                <Icon size={20} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default AdminSidebar;

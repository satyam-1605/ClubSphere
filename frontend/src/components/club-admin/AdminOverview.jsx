import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Users, Heart, CalendarDays, CheckCircle, Plus, Megaphone, Eye } from 'lucide-react';
import { useAdminEvents, useAdminAnnouncements } from '../../hooks/useClubAdmin';
import { formatRelativeDate, getEventStatusStyle } from '../../utils/helpers';

const AdminOverview = ({ club, onNavigate }) => {
  const { events } = useAdminEvents(club?._id);
  const { announcements } = useAdminAnnouncements(club?._id);

  const stats = [
    { label: 'Total Members', value: club?.memberCount || 0, icon: Users, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { label: 'Followers', value: club?.followerCount || 0, icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/10' },
    { label: 'Total Events', value: club?.eventCount || events.length, icon: CalendarDays, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { label: 'Active Members', value: club?.members?.filter(m => m.isActive).length || 0, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  ];

  const recentEvents = events.slice(0, 5);
  const recentAnnouncements = announcements.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]"
          >
            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon size={18} className={stat.color} />
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="flex flex-wrap gap-3">
        <button
          onClick={() => onNavigate('events')}
          disabled={club?.status === 'pending'}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-40"
        >
          <Plus size={16} /> Create Event
        </button>
        <button onClick={() => onNavigate('announcements')} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm font-medium text-white hover:bg-white/[0.1] transition-all">
          <Megaphone size={16} /> Add Announcement
        </button>
        <button onClick={() => onNavigate('members')} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm font-medium text-white hover:bg-white/[0.1] transition-all">
          <Users size={16} /> View Members
        </button>
      </motion.div>

      {/* Recent Events */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h3 className="text-base font-semibold text-white mb-4">Recent Events</h3>
        {recentEvents.length === 0 ? (
          <div className="text-center py-10 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <CalendarDays size={24} className="mx-auto text-gray-600 mb-2" />
            <p className="text-sm text-gray-500">No events yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {recentEvents.map((event, i) => {
              const st = getEventStatusStyle(event.status);
              return (
                <Link key={event._id || i} to={`/events/${event._id}`} className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-all">
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-white/[0.06] shrink-0">
                    {event.posterUrl ? <img src={event.posterUrl} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-violet-500/20" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{event.title}</p>
                    <p className="text-[11px] text-gray-500">{formatRelativeDate(event.createdAt)}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${st.bg} ${st.text}`}>{st.label}</span>
                  <span className="text-[11px] text-gray-500 flex items-center gap-1"><Eye size={10} />{event.currentRegistrations || 0}</span>
                </Link>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Recent Announcements */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <h3 className="text-base font-semibold text-white mb-4">Recent Announcements</h3>
        {recentAnnouncements.length === 0 ? (
          <div className="text-center py-10 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <Megaphone size={24} className="mx-auto text-gray-600 mb-2" />
            <p className="text-sm text-gray-500">No announcements</p>
          </div>
        ) : (
          <div className="space-y-2">
            {recentAnnouncements.map((ann, i) => (
              <div key={ann._id || i} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="flex items-center gap-2 mb-1">
                  {ann.isPinned && <span className="text-[10px]">📌</span>}
                  <p className="text-sm font-medium text-white">{ann.title}</p>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${ann.type === 'urgent' ? 'bg-red-500/15 text-red-400' : ann.type === 'important' ? 'bg-amber-500/15 text-amber-400' : 'bg-gray-500/15 text-gray-400'}`}>{ann.type}</span>
                </div>
                <p className="text-xs text-gray-500">{formatRelativeDate(ann.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default AdminOverview;

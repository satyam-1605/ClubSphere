import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell, Clock, Calendar, CheckCircle, XCircle, Edit3, Ban, Megaphone,
  Users, AlertTriangle, Sparkles, Trash2, CheckCheck, ChevronLeft,
  Loader2, Smartphone, Mail, ArrowDown
} from 'lucide-react';
import { useNotifications, useUnreadCount } from '../hooks/useNotifications';
import { useAuth } from '../context/AuthContext';
import { formatRelativeDate } from '../utils/helpers';

// ─── Type config ─────────────────────────────────────────────────
const NOTIF_TYPES = {
  event_reminder:            { icon: Clock,        color: 'border-orange-500', bg: 'bg-orange-500/10', iconColor: 'text-orange-400' },
  new_event:                 { icon: Calendar,     color: 'border-cyan-500',   bg: 'bg-cyan-500/10',   iconColor: 'text-cyan-400' },
  registration_confirmation: { icon: CheckCircle,  color: 'border-emerald-500', bg: 'bg-emerald-500/10', iconColor: 'text-emerald-400' },
  event_registration:        { icon: CheckCircle,  color: 'border-emerald-500', bg: 'bg-emerald-500/10', iconColor: 'text-emerald-400' },
  new_registration:          { icon: Users,        color: 'border-cyan-500',   bg: 'bg-cyan-500/10',   iconColor: 'text-cyan-400' },
  registration_cancelled:    { icon: XCircle,      color: 'border-red-500',    bg: 'bg-red-500/10',    iconColor: 'text-red-400' },
  event_updated:             { icon: Edit3,        color: 'border-blue-500',   bg: 'bg-blue-500/10',   iconColor: 'text-blue-400' },
  event_cancelled:           { icon: Ban,          color: 'border-red-500',    bg: 'bg-red-500/10',    iconColor: 'text-red-400' },
  club_announcement:         { icon: Megaphone,    color: 'border-violet-500', bg: 'bg-violet-500/10', iconColor: 'text-violet-400' },
  club_followed:             { icon: Users,        color: 'border-pink-500',   bg: 'bg-pink-500/10',   iconColor: 'text-pink-400' },
  club_status_updated:       { icon: AlertTriangle, color: 'border-amber-500', bg: 'bg-amber-500/10', iconColor: 'text-amber-400' },
  system_alert:              { icon: AlertTriangle, color: 'border-amber-500', bg: 'bg-amber-500/10', iconColor: 'text-amber-400' },
  welcome:                   { icon: Sparkles,     color: 'border-violet-500', bg: 'bg-gradient-to-r from-violet-500/10 to-cyan-500/10', iconColor: 'text-violet-400' },
};

const EVENT_TYPES = ['event_reminder', 'new_event', 'registration_confirmation', 'event_registration', 'new_registration', 'registration_cancelled', 'event_updated', 'event_cancelled'];
const CLUB_TYPES = ['club_announcement', 'club_followed', 'club_status_updated'];
const SYSTEM_TYPES = ['system_alert', 'welcome'];

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'events', label: 'Events' },
  { id: 'clubs', label: 'Clubs' },
  { id: 'system', label: 'System' },
];

export default function Notifications() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { notifications, isLoading, total, hasMore, loadMore, markAsRead, markAllAsRead, deleteNotification, refetch } = useNotifications();
  const { count: unreadCount, refetch: refetchCount } = useUnreadCount(isAuthenticated);
  const [activeTab, setActiveTab] = useState('all');
  const [markingAll, setMarkingAll] = useState(false);

  const filtered = useMemo(() => {
    let list = [...notifications];

    // Tab filter
    switch (activeTab) {
      case 'unread':
        list = list.filter(n => !n.isRead);
        break;
      case 'events':
        list = list.filter(n => EVENT_TYPES.includes(n.type));
        break;
      case 'clubs':
        list = list.filter(n => CLUB_TYPES.includes(n.type));
        break;
      case 'system':
        list = list.filter(n => SYSTEM_TYPES.includes(n.type));
        break;
    }

    // Priority sort: high-priority first, then by date
    list.sort((a, b) => {
      const aPri = (a.priority || 0) >= 4 ? 1 : 0;
      const bPri = (b.priority || 0) >= 4 ? 1 : 0;
      if (aPri !== bPri) return bPri - aPri;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return list;
  }, [notifications, activeTab]);

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    await markAllAsRead();
    refetchCount();
    setMarkingAll(false);
  };

  const handleMarkRead = async (notifId) => {
    await markAsRead(notifId);
    refetchCount();
  };

  const handleDelete = async (notifId) => {
    await deleteNotification(notifId);
    refetchCount();
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white">
      {/* Grain */}
      <div className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors mb-6">
          <ChevronLeft size={16} /> Back
        </button>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white font-clash">Notifications</h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-500/15 text-violet-400 border border-violet-500/20">
                {unreadCount} unread
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              disabled={markingAll}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm font-medium text-gray-300 hover:bg-white/[0.1] transition-all disabled:opacity-50"
            >
              {markingAll ? <Loader2 size={14} className="animate-spin" /> : <CheckCheck size={14} />}
              Mark All Read
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] mb-6 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-white/[0.08] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notification list */}
        {isLoading && notifications.length === 0 ? (
          <div className="space-y-3">
            {[0,1,2,3,4].map(i => <div key={i} className="h-20 rounded-xl bg-white/[0.04] animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/[0.04] flex items-center justify-center">
              <Bell size={24} className="text-gray-600" />
            </div>
            <p className="text-lg font-semibold text-gray-300">You're all caught up! 🎉</p>
            <p className="text-sm text-gray-500 mt-1">No notifications to show</p>
          </motion.div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {filtered.map((notif, i) => (
                <NotificationItem
                  key={notif._id}
                  notif={notif}
                  index={i}
                  onMarkRead={handleMarkRead}
                  onDelete={handleDelete}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Load more */}
        {hasMore && notifications.length > 0 && (
          <div className="text-center mt-8">
            <button
              onClick={loadMore}
              disabled={isLoading}
              className="flex items-center gap-2 mx-auto px-6 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm font-medium text-gray-300 hover:bg-white/[0.1] transition-all disabled:opacity-50"
            >
              {isLoading ? <Loader2 size={14} className="animate-spin" /> : <ArrowDown size={14} />}
              Load More
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Notification Item ───────────────────────────────────────────
const NotificationItem = ({ notif, index, onMarkRead, onDelete }) => {
  const [hovering, setHovering] = useState(false);
  const typeConfig = NOTIF_TYPES[notif.type] || NOTIF_TYPES.system_alert;
  const Icon = typeConfig.icon;
  const isHighPriority = (notif.priority || 0) >= 4;

  const handleClick = () => {
    if (!notif.isRead) onMarkRead(notif._id);
  };

  // Determine link destination
  let linkTo = null;
  if (notif.data?.event?._id) linkTo = `/events/${notif.data.event._id}`;
  else if (notif.data?.club?._id) linkTo = `/clubs/${notif.data.club._id}`;

  const content = (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100, height: 0, marginBottom: 0, overflow: 'hidden' }}
      transition={{ delay: index * 0.03, layout: { duration: 0.3 } }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onClick={handleClick}
      className={`relative flex items-start gap-4 p-4 rounded-xl border-l-[3px] transition-all cursor-pointer group
        ${notif.isRead
          ? 'bg-white/[0.02] border-l-transparent border border-r-white/[0.04] border-t-white/[0.04] border-b-white/[0.04] opacity-70'
          : `bg-white/[0.04] ${typeConfig.color} border border-r-white/[0.06] border-t-white/[0.06] border-b-white/[0.06]`
        }
        hover:bg-white/[0.05]
      `}
    >
      {/* Icon */}
      <div className={`w-10 h-10 rounded-xl ${typeConfig.bg} flex items-center justify-center shrink-0`}>
        <Icon size={18} className={typeConfig.iconColor} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className={`text-sm line-clamp-1 ${notif.isRead ? 'text-gray-400 font-normal' : 'text-white font-semibold'}`}>
            {notif.title}
          </p>
          {isHighPriority && (
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-amber-400 uppercase shrink-0">Important</span>
          )}
        </div>
        <p className="text-xs text-gray-500 line-clamp-2 mb-1.5">{notif.message}</p>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-gray-600">{formatRelativeDate(notif.createdAt)}</span>
          {notif.sentVia && (
            <span className="text-[10px] text-gray-600 flex items-center gap-1">
              {notif.sentVia === 'email' ? <Mail size={9} /> : <Smartphone size={9} />}
              {notif.sentVia}
            </span>
          )}
          {linkTo && (
            <Link
              to={linkTo}
              onClick={(e) => e.stopPropagation()}
              className="text-[11px] text-violet-400 hover:text-violet-300"
            >
              {notif.data?.event ? 'View Event →' : 'View Club →'}
            </Link>
          )}
        </div>
      </div>

      {/* Right side */}
      <div className="shrink-0 flex items-center gap-2">
        {!notif.isRead && (
          <motion.span layout className="w-2.5 h-2.5 rounded-full bg-violet-500" />
        )}
        <AnimatePresence>
          {hovering && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={(e) => { e.stopPropagation(); onDelete(notif._id); }}
              className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <Trash2 size={14} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );

  return content;
};

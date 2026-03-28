import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, Globe, Star, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useMyRegistrations } from '../../hooks/useDashboard';
import { useRegister, useSubmitFeedback } from '../../hooks/useEvents';
import { formatDateTime, formatDate, getEventTypeColor } from '../../utils/helpers';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'waitlisted', label: 'Waitlisted' },
  { id: 'cancelled', label: 'Cancelled' },
];

const MyEventsSection = () => {
  const { upcoming, past, waitlisted, cancelled, isLoading, refetch } = useMyRegistrations();
  const { cancel, isLoading: cancelLoading } = useRegister();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [cancellingId, setCancellingId] = useState(null);

  const tabData = { upcoming, past, waitlisted, cancelled };
  const currentList = tabData[activeTab] || [];

  // Activity chart data (last 6 months)
  const chartData = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = subMonths(new Date(), i);
      const monthStart = startOfMonth(d);
      const monthEnd = endOfMonth(d);
      const count = past.filter(r =>
        r.status === 'attended' && r.event?.startDate &&
        isWithinInterval(new Date(r.event.startDate), { start: monthStart, end: monthEnd })
      ).length;
      months.push({ month: format(d, 'MMM'), count });
    }
    return months;
  }, [past]);

  const handleCancel = async (eventId) => {
    setCancellingId(eventId);
    const result = await cancel(eventId);
    if (result.success) refetch();
    setCancellingId(null);
  };

  return (
    <div className="space-y-8">
      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white/[0.08] text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab.label}
            <span className="ml-1.5 text-[11px] text-gray-500">
              ({tabData[tab.id]?.length || 0})
            </span>
          </button>
        ))}
      </div>

      {/* Event list */}
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map(i => (
            <div key={i} className="h-24 rounded-xl bg-white/[0.04] animate-pulse" />
          ))}
        </div>
      ) : currentList.length === 0 ? (
        <EmptyState tab={activeTab} />
      ) : (
        <div className="space-y-3">
          {currentList.map((reg, i) => (
            <RegistrationRow
              key={reg._id || i}
              reg={reg}
              index={i}
              tab={activeTab}
              onCancel={handleCancel}
              cancelling={cancellingId === reg.event?._id}
              onFeedback={refetch}
            />
          ))}
        </div>
      )}

      {/* Activity chart */}
      {past.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.06]"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Activity — Events Attended</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#14141f', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, color: '#fff', fontSize: 12 }}
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  {chartData.map((_, index) => (
                    <Cell key={index} fill={index === chartData.length - 1 ? '#7C3AED' : '#3b3b5c'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}
    </div>
  );
};

const RegistrationRow = ({ reg, index, tab, onCancel, cancelling, onFeedback }) => {
  const event = reg.event;
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(reg.feedback?.rating || 0);
  const [comment, setComment] = useState(reg.feedback?.comment || '');
  const { submitFeedback, isLoading: fbLoading } = useSubmitFeedback();
  const hasFeedback = !!reg.feedback;

  if (!event) return null;
  const tc = getEventTypeColor(event.type);

  const handleFeedback = async () => {
    if (rating === 0) return;
    const result = await submitFeedback(reg._id, { rating, comment });
    if (result.success) {
      setShowFeedback(false);
      onFeedback?.();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="rounded-xl bg-white/[0.03] border border-white/[0.06] overflow-hidden"
    >
      <Link
        to={`/events/${event._id}`}
        className="flex items-center gap-4 p-4 hover:bg-white/[0.02] transition-all group"
      >
        <div className="w-14 h-14 rounded-lg overflow-hidden bg-white/[0.06] shrink-0">
          {event.posterUrl ? (
            <img src={event.posterUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${tc.gradient} opacity-50`} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-white line-clamp-1">{event.title}</h4>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500 mt-1">
            {event.club?.name && <span>{event.club.name}</span>}
            {event.startDate && (
              <span className="flex items-center gap-1"><Clock size={10} />{formatDate(event.startDate)}</span>
            )}
            {event.locationType && (
              <span className="flex items-center gap-1 capitalize">
                {event.locationType === 'online' ? <Globe size={10} /> : <MapPin size={10} />}
                {event.locationType}
              </span>
            )}
          </div>
        </div>
        <div className="shrink-0 flex items-center gap-2">
          {tab === 'past' && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              reg.status === 'attended' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-500/15 text-gray-400'
            }`}>
              {reg.status === 'attended' ? '✓ Attended' : 'Missed'}
            </span>
          )}
          {tab === 'waitlisted' && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-yellow-500/15 text-yellow-400">
              ⏳ Waitlisted
            </span>
          )}
          {tab === 'cancelled' && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-500/15 text-red-400">
              Cancelled
            </span>
          )}
        </div>
      </Link>

      {/* Actions */}
      <div className="px-4 pb-3 flex items-center gap-2">
        {tab === 'upcoming' && (
          <button
            onClick={() => onCancel(event._id)}
            disabled={cancelling}
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-red-400 bg-red-500/[0.06] border border-red-500/15 hover:bg-red-500/10 transition-all disabled:opacity-50"
          >
            {cancelling ? 'Cancelling...' : 'Cancel Registration'}
          </button>
        )}
        {tab === 'past' && reg.status === 'attended' && !hasFeedback && (
          <button
            onClick={(e) => { e.preventDefault(); setShowFeedback(!showFeedback); }}
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-violet-400 bg-violet-500/[0.06] border border-violet-500/15 hover:bg-violet-500/10 transition-all"
          >
            Leave Feedback
          </button>
        )}
        {tab === 'past' && hasFeedback && (
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map(s => (
              <Star key={s} size={12} className={s <= reg.feedback.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'} />
            ))}
            <span className="text-[11px] text-gray-500 ml-1">{reg.feedback.rating}/5</span>
          </div>
        )}
      </div>

      {/* Inline feedback form */}
      <AnimatePresence>
        {showFeedback && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3 border-t border-white/[0.06] pt-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} onClick={() => setRating(s)} className="p-0.5">
                    <Star size={20} className={s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600 hover:text-gray-500'} />
                  </button>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value.slice(0, 500))}
                placeholder="Share your experience..."
                rows={2}
                className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-sm text-white placeholder-gray-500 outline-none resize-none focus:border-violet-500/40 transition-all"
              />
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowFeedback(false)} className="px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-white transition-colors">
                  Cancel
                </button>
                <button
                  onClick={handleFeedback}
                  disabled={rating === 0 || fbLoading}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-violet-500/15 text-violet-400 border border-violet-500/20 hover:bg-violet-500/25 transition-all disabled:opacity-40"
                >
                  {fbLoading ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const EmptyState = ({ tab }) => {
  const messages = {
    upcoming: { text: 'No upcoming events', sub: 'Browse events and register!', link: '/events', linkText: 'Browse Events' },
    past: { text: 'No past events', sub: 'Events you attend will appear here', link: null },
    waitlisted: { text: 'No waitlisted events', sub: "You're not on any waitlists", link: null },
    cancelled: { text: 'No cancelled registrations', sub: 'Your cancellation history is clear', link: null },
  };
  const m = messages[tab] || messages.upcoming;

  return (
    <div className="text-center py-16 rounded-xl bg-white/[0.02] border border-white/[0.04]">
      <CalendarDays size={28} className="mx-auto text-gray-600 mb-3" />
      <p className="text-sm text-gray-400 font-medium">{m.text}</p>
      <p className="text-xs text-gray-500 mt-1">{m.sub}</p>
      {m.link && (
        <Link to={m.link} className="inline-block mt-3 text-xs text-violet-400 hover:text-violet-300">
          {m.linkText} →
        </Link>
      )}
    </div>
  );
};

export default MyEventsSection;

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  CalendarDays, Building2, CheckCircle, Bell, Sparkles, Flame,
  Clock, MapPin, Globe, Video, ChevronRight, ArrowRight, Eye, Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMyRegistrations, useRecommendations } from '../../hooks/useDashboard';
import { useUnreadCount } from '../../hooks/useNotifications';
import {
  formatDate, formatDateTime, getEventTypeColor, getCategoryColor,
  getSeatsInfo, truncateText
} from '../../utils/helpers';
import { formatDistanceToNow, isToday, isTomorrow } from 'date-fns';

const OverviewSection = ({ onNavigateSettings }) => {
  const { user } = useAuth();
  const { upcoming, isLoading: regLoading, registrations } = useMyRegistrations();
  const { recEvents, recClubs, isLoading: recLoading, isColdStart } = useRecommendations(user?.interests);
  const { count: unreadCount } = useUnreadCount();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const stats = [
    { label: 'Registered Events', value: registrations?.filter(r => r.status === 'registered').length || 0, icon: CalendarDays, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { label: 'Clubs Following', value: user?.totalClubsFollowed || user?.clubsFollowing?.length || 0, icon: Building2, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { label: 'Events Attended', value: user?.eventsAttended || registrations?.filter(r => r.status === 'attended').length || 0, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Unread Notifications', value: unreadCount, icon: Bell, color: 'text-pink-400', bg: 'bg-pink-500/10' },
  ];

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-2xl bg-gradient-to-br from-violet-500/10 via-cyan-500/5 to-transparent border border-white/[0.06]"
      >
        <h2 className="text-2xl font-bold text-white font-clash mb-1">
          {greeting}, {user?.name?.split(' ')[0]}! 👋
        </h2>
        <p className="text-sm text-gray-400">
          {user?.department ? `${user.department}` : ''}{user?.yearOfStudy ? ` | Year ${user.yearOfStudy}` : ''}
        </p>
        {user?.isNewUser && (
          <div className="mt-4 p-4 rounded-xl bg-violet-500/10 border border-violet-500/20">
            <p className="text-sm text-violet-300 font-medium">Welcome to ClubSphere! 🎉</p>
            <p className="text-xs text-gray-400 mt-1">Start by exploring clubs and events to find your community.</p>
          </div>
        )}
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-all"
          >
            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon size={18} className={stat.color} />
            </div>
            <p className="text-2xl font-bold text-white">
              <AnimatedCounter value={stat.value} />
            </p>
            <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* AI Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {/* Cold start nudge */}
        {isColdStart && (
          <div className="mb-4 p-4 rounded-xl bg-amber-500/[0.06] border border-amber-500/15 flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex-1">
              <p className="text-sm text-amber-400 font-medium">🎯 Want picks tailored to you?</p>
              <p className="text-xs text-gray-400 mt-0.5">Set your interests to get personalized recommendations</p>
            </div>
            <button
              onClick={onNavigateSettings}
              className="px-4 py-2 rounded-lg bg-amber-500/15 text-amber-400 text-xs font-semibold border border-amber-500/20 hover:bg-amber-500/25 transition-all shrink-0"
            >
              Set Interests
            </button>
          </div>
        )}

        {/* Recommended Events */}
        {(recEvents.length > 0 || recLoading) && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                {isColdStart ? (
                  <><Flame size={16} className="text-orange-400" /> Trending Events</>
                ) : (
                  <><Sparkles size={16} className="text-violet-400" /> Picked for You</>
                )}
              </h3>
              <Link to="/events" className="text-xs text-gray-400 hover:text-white transition-colors flex items-center gap-1">
                View All <ArrowRight size={12} />
              </Link>
            </div>

            {recLoading ? (
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {[0, 1, 2].map(i => (
                  <div key={i} className="shrink-0 w-64 h-48 rounded-xl bg-white/[0.04] animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory">
                {recEvents.slice(0, 5).map((event, i) => {
                  const tc = getEventTypeColor(event.type);
                  return (
                    <Link
                      key={event._id || i}
                      to={`/events/${event._id}`}
                      className="shrink-0 w-64 snap-start group"
                    >
                      <div className="relative h-48 rounded-xl overflow-hidden border border-white/[0.06] bg-white/[0.03] hover:border-white/[0.12] transition-all">
                        {event.posterUrl ? (
                          <img src={event.posterUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className={`w-full h-full bg-gradient-to-br ${tc.gradient} opacity-30`} />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/60 to-transparent" />
                        <div className="absolute top-3 left-3 flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${tc.bg} ${tc.text}`}>{event.type}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${isColdStart ? 'bg-orange-500/15 text-orange-400' : 'bg-violet-500/15 text-violet-400'}`}>
                            {isColdStart ? '🔥 Trending' : '✨ For You'}
                          </span>
                        </div>
                        <div className="absolute inset-x-0 bottom-0 p-4">
                          <h4 className="text-sm font-semibold text-white line-clamp-2 mb-1">{event.title}</h4>
                          <div className="flex items-center gap-3 text-[11px] text-gray-400">
                            {event.startDate && <span>{formatDate(event.startDate)}</span>}
                            {event.views !== undefined && (
                              <span className="flex items-center gap-1"><Eye size={10} />{event.views}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Recommended Clubs */}
        {(recClubs.length > 0 || recLoading) && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                {isColdStart ? (
                  <><Flame size={16} className="text-orange-400" /> Popular Clubs</>
                ) : (
                  <><Sparkles size={16} className="text-violet-400" /> Clubs for You</>
                )}
              </h3>
              <Link to="/clubs" className="text-xs text-gray-400 hover:text-white transition-colors flex items-center gap-1">
                View All <ArrowRight size={12} />
              </Link>
            </div>

            {recLoading ? (
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {[0, 1, 2].map(i => (
                  <div key={i} className="shrink-0 w-56 h-24 rounded-xl bg-white/[0.04] animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory">
                {recClubs.slice(0, 5).map((club, i) => {
                  const cc = getCategoryColor(club.category);
                  return (
                    <Link
                      key={club._id || i}
                      to={`/clubs/${club._id}`}
                      className="shrink-0 w-56 snap-start group"
                    >
                      <div className="flex items-center gap-3 p-4 rounded-xl border border-white/[0.06] bg-white/[0.03] hover:bg-white/[0.05] hover:border-white/[0.12] transition-all">
                        <div className={`w-11 h-11 rounded-xl overflow-hidden bg-white/[0.06] shrink-0 ring-1 ${cc.ring}`}>
                          {club.logoUrl ? (
                            <img src={club.logoUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className={`w-full h-full bg-gradient-to-br ${cc.gradient} flex items-center justify-center text-white font-bold text-sm`}>
                              {club.name?.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-white line-clamp-1">{club.name}</h4>
                          <div className="flex items-center gap-2 text-[11px] text-gray-500">
                            <span className={`${cc.text}`}>{club.category}</span>
                            <span className="flex items-center gap-1"><Users size={10} />{club.memberCount || 0}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </motion.div>

      {/* Upcoming registered events */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-white">Your Upcoming Events</h3>
          <span className="text-xs text-gray-500">{upcoming.length} events</span>
        </div>

        {regLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map(i => (
              <div key={i} className="h-20 rounded-xl bg-white/[0.04] animate-pulse" />
            ))}
          </div>
        ) : upcoming.length === 0 ? (
          <div className="text-center py-12 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <CalendarDays size={28} className="mx-auto text-gray-600 mb-3" />
            <p className="text-sm text-gray-500">No upcoming events</p>
            <Link to="/events" className="inline-block mt-3 text-xs text-violet-400 hover:text-violet-300">
              Browse Events →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.slice(0, 5).map((reg, i) => {
              const event = reg.event;
              if (!event) return null;
              const eventDate = event.startDate ? new Date(event.startDate) : null;
              const tc = getEventTypeColor(event.type);

              let countdown = '';
              let countdownClass = 'text-gray-400';
              if (eventDate) {
                if (isToday(eventDate)) {
                  countdown = "Today!";
                  countdownClass = 'text-emerald-400 font-semibold';
                } else if (isTomorrow(eventDate)) {
                  countdown = "Tomorrow";
                  countdownClass = 'text-amber-400';
                } else {
                  countdown = formatDistanceToNow(eventDate, { addSuffix: true });
                }
              }

              return (
                <motion.div
                  key={reg._id || i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Link
                    to={`/events/${event._id}`}
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-all group"
                  >
                    {/* Poster thumbnail */}
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-white/[0.06] shrink-0">
                      {event.posterUrl ? (
                        <img src={event.posterUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className={`w-full h-full bg-gradient-to-br ${tc.gradient} opacity-50`} />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-white line-clamp-1 group-hover:text-white/90">
                        {event.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500 mt-1">
                        {event.club?.name && <span>{event.club.name}</span>}
                        {event.startDate && <span>{formatDateTime(event.startDate)}</span>}
                        {event.locationType && (
                          <span className="flex items-center gap-1 capitalize">
                            {event.locationType === 'online' ? <Globe size={10} /> : <MapPin size={10} />}
                            {event.locationType}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right side */}
                    <div className="shrink-0 text-right">
                      <span className={`text-xs ${countdownClass}`}>{countdown}</span>
                      {reg.remindersSent?.['24h'] && (
                        <div className="text-[10px] text-gray-600 mt-1">🔔 Reminded</div>
                      )}
                    </div>

                    <ChevronRight size={16} className="text-gray-600 group-hover:text-gray-400 shrink-0" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
};

// Animated counter component
const AnimatedCounter = ({ value }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }
    let start = 0;
    const duration = 600;
    const step = Math.ceil(value / (duration / 16));
    const interval = setInterval(() => {
      start += step;
      if (start >= value) {
        setDisplay(value);
        clearInterval(interval);
      } else {
        setDisplay(start);
      }
    }, 16);
    return () => clearInterval(interval);
  }, [value]);
  return <>{display}</>;
};

export default OverviewSection;

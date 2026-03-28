import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPin, Globe, Shuffle, Users, ArrowUpRight } from 'lucide-react';
import { getEventTypeColor, getSeatsInfo } from '../../utils/helpers';

const EventCard = ({ event, index = 0 }) => {
  const tc = getEventTypeColor(event.type);
  const seats = getSeatsInfo(event);
  const startDate = event.startDate ? new Date(event.startDate) : null;
  const isRegOpen = event.isRegistrationOpen && !seats.full;
  const isPast = startDate ? startDate < new Date() : false;

  const locationIcon = {
    physical: <MapPin size={11} />,
    online: <Globe size={11} />,
    hybrid: <Shuffle size={11} />,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Link to={`/events/${event._id}`} className="block group">
        <div className="relative h-72 sm:h-80 md:h-[380px] rounded-2xl overflow-hidden border border-white/[0.06] bg-white/[0.02] transition-all duration-500 hover:border-white/[0.12] hover:shadow-2xl hover:shadow-black/20 hover:-translate-y-1.5">

          {/* Poster */}
          <div className="absolute inset-0">
            {event.posterUrl ? (
              <img src={event.posterUrl} alt={event.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            ) : (
              <div className={`w-full h-full bg-gradient-to-br ${tc.gradient} opacity-20`} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/60 to-[#0A0A0F]/10" />
          </div>

          {/* Top badges */}
          <div className="relative flex items-start justify-between p-3.5 sm:p-4 z-10">
            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${tc.bg} ${tc.text} border ${tc.border}`}>
              {event.type}
            </span>

            {startDate && (
              <div className="flex flex-col items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 text-white shadow-lg">
                <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider opacity-80">
                  {startDate.toLocaleDateString('en-US', { month: 'short' })}
                </span>
                <span className="text-lg sm:text-xl font-bold -mt-0.5 leading-none">
                  {startDate.getDate()}
                </span>
              </div>
            )}
          </div>

          {/* Bottom content */}
          <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5 z-10 flex flex-col gap-2">
            <h3 className="text-base sm:text-lg font-bold text-white leading-tight line-clamp-2">
              {event.title}
            </h3>

            {event.club && (
              <div className="flex items-center gap-2">
                {event.club.logoUrl ? (
                  <img src={event.club.logoUrl} alt="" className="w-4 h-4 sm:w-5 sm:h-5 rounded-full object-cover border border-white/10" />
                ) : (
                  <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/10 flex items-center justify-center text-[8px] font-bold text-gray-400">
                    {event.club.name?.charAt(0)}
                  </div>
                )}
                <span className="text-[11px] text-gray-400 line-clamp-1">{event.club.name}</span>
              </div>
            )}

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-2.5 text-[10px] sm:text-[11px] text-gray-400">
              {event.locationType && (
                <span className="flex items-center gap-1">
                  {locationIcon[event.locationType]}
                  <span className="capitalize">{event.locationType}</span>
                </span>
              )}
              <span className={`flex items-center gap-1 ${seats.color}`}>
                <Users size={11} />
                {seats.text}
              </span>
            </div>

            {/* Status bar */}
            <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
              {event.registrationRequired === false ? (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                  Free Entry
                </span>
              ) : isRegOpen ? (
                <span className="relative px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Open
                </span>
              ) : seats.full ? (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-red-500/15 text-red-400">Full</span>
              ) : isPast ? (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-gray-500/15 text-gray-400">Ended</span>
              ) : (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-gray-500/15 text-gray-400">Closed</span>
              )}

              <span className="flex items-center gap-1 text-[11px] font-medium text-white/0 group-hover:text-gray-400 transition-all duration-300">
                View <ArrowUpRight size={12} />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default EventCard;

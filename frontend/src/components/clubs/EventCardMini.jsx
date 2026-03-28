import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Clock, Users } from 'lucide-react';
import { formatDateTime, getCategoryColor } from '../../utils/helpers';

const EventCardMini = ({ event, index = 0 }) => {
  const categoryColor = getCategoryColor(event.category);
  const isPast = event.date ? new Date(event.date) < new Date() : false;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <Link
        to={`/events/${event._id}`}
        className={`block group rounded-xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-sm
          hover:border-white/[0.12] hover:bg-white/[0.05] transition-all duration-300
          ${isPast ? 'opacity-60' : ''}`}
      >
        <div className="flex gap-4 p-4">
          {/* Date badge */}
          <div className={`shrink-0 flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${categoryColor.gradient} text-white`}>
            <span className="text-[10px] font-semibold uppercase tracking-wider opacity-80">
              {event.date ? new Date(event.date).toLocaleDateString('en-US', { month: 'short' }) : '—'}
            </span>
            <span className="text-xl font-bold -mt-0.5">
              {event.date ? new Date(event.date).getDate() : '—'}
            </span>
          </div>

          {/* Event info */}
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-white group-hover:text-white/90 transition-colors line-clamp-1 mb-1">
              {event.title}
            </h4>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
              {event.date && (
                <span className="flex items-center gap-1">
                  <Clock size={11} />
                  {formatDateTime(event.date)}
                </span>
              )}
              {event.venue && (
                <span className="flex items-center gap-1">
                  <MapPin size={11} />
                  <span className="line-clamp-1">{event.venue}</span>
                </span>
              )}
              {event.registeredCount !== undefined && (
                <span className="flex items-center gap-1">
                  <Users size={11} />
                  {event.registeredCount} registered
                </span>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="shrink-0 flex items-start">
            {isPast ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-500/15 text-gray-400">
                Past
              </span>
            ) : (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${categoryColor.bg} ${categoryColor.text}`}>
                Upcoming
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default EventCardMini;

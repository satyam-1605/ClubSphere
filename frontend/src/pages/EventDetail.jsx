import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import {
  ChevronLeft, Calendar, Clock, MapPin, Globe, Shuffle, Tag, Eye,
  Heart, Share2, Copy, Check, AlertTriangle, Sparkles, Users, Mail, Phone, User
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import RegistrationCard from '../components/events/RegistrationCard';
import FeedbackForm from '../components/events/FeedbackForm';
import { useAuth } from '../context/AuthContext';
import { useEventDetail, useRegistrationStatus } from '../hooks/useEvents';
import {
  getEventTypeColor, getCategoryColor, getEventStatusStyle,
  formatEventDate, formatDate, getSeatsInfo
} from '../utils/helpers';

export default function EventDetail() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const { event, isLoading, error, refetch: refetchEvent } = useEventDetail(eventId);
  const { registration, isLoading: regLoading, refetch: refetchReg } = useRegistrationStatus(
    isAuthenticated ? eventId : null
  );

  const [copied, setCopied] = React.useState(false);

  // Handle 404
  useEffect(() => {
    if (!isLoading && error) {
      const timer = setTimeout(() => navigate('/events', { replace: true }), 3000);
      return () => clearTimeout(timer);
    }
  }, [isLoading, error, navigate]);

  // Body styles
  useEffect(() => {
    document.body.style.backgroundColor = '#0A0A0F';
    document.body.style.color = '#ffffff';
    return () => {
      document.body.style.backgroundColor = '';
      document.body.style.color = '';
    };
  }, []);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* fallback */ }
  };

  const handleRegistrationChange = () => {
    refetchEvent();
    refetchReg();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] text-white">
        <Navbar />
        <DetailSkeleton />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] text-white">
        <Navbar />
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6 pt-28">
          <div className="w-20 h-20 rounded-2xl bg-red-500/10 flex items-center justify-center mb-6">
            <AlertTriangle size={36} className="text-red-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Event not found</h2>
          <p className="text-gray-500 mb-6">This event doesn't exist or has been removed. Redirecting...</p>
          <Link
            to="/events"
            className="px-6 py-2.5 rounded-xl bg-violet-500/15 text-violet-400 border border-violet-500/30 text-sm font-medium hover:bg-violet-500/25 transition-colors"
          >
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  const typeColor = getEventTypeColor(event.type);
  const categoryColor = getCategoryColor(event.category);
  const statusStyle = getEventStatusStyle(event.status);
  const seats = getSeatsInfo(event);

  const locationIcon = {
    physical: <MapPin size={15} />,
    online: <Globe size={15} />,
    hybrid: <Shuffle size={15} />,
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white selection:bg-violet-500/30">
      {/* Grain */}
      <div
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
      />

      <Navbar />

      {/* Cancelled banner */}
      {event.status === 'cancelled' && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-20 left-0 right-0 z-40 py-3 px-4 text-center text-sm font-medium bg-red-500/15 text-red-400 border-b border-red-500/20"
        >
          <AlertTriangle size={14} className="inline mr-2 relative -top-px" />
          This event has been <strong>cancelled</strong>.
        </motion.div>
      )}

      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative h-56 sm:h-72 md:h-80 lg:h-[420px] overflow-hidden"
      >
        {event.posterUrl ? (
          <img src={event.posterUrl} alt={event.title} className="w-full h-full object-cover" />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${typeColor.gradient} opacity-30`} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/60 to-[#0A0A0F]/30" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F]/50 to-transparent h-28" />

        {/* Back */}
        <div className="absolute top-24 left-4 sm:left-8 z-20">
          <Link
            to="/events"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/30 backdrop-blur-md border border-white/10 text-sm text-white/80 hover:text-white hover:bg-black/50 transition-all"
          >
            <ChevronLeft size={16} /> All Events
          </Link>
        </div>

        {/* Overlay badges on banner */}
        <div className="absolute inset-x-0 bottom-0 max-w-6xl mx-auto px-4 sm:px-8 pb-8 z-10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm ${typeColor.bg} ${typeColor.text} border ${typeColor.border}`}>
              {event.type}
            </span>
            {event.category && (
              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm ${categoryColor.bg} ${categoryColor.text} border ${categoryColor.border}`}>
                {event.category}
              </span>
            )}
            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm ${statusStyle.bg} ${statusStyle.text}`}>
              {statusStyle.pulse && <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-500 mr-1.5 animate-pulse" />}
              {statusStyle.label}
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold font-clash text-white leading-tight mb-3 max-w-3xl">
            {event.title}
          </h1>
          {event.club && (
            <Link
              to={`/clubs/${event.club._id}`}
              className="inline-flex items-center gap-2 group hover:opacity-80 transition-opacity"
            >
              {event.club.logoUrl ? (
                <img src={event.club.logoUrl} alt="" className="w-7 h-7 rounded-full object-cover border border-white/20" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-gray-400">
                  {event.club.name?.charAt(0)}
                </div>
              )}
              <span className="text-sm text-gray-300 group-hover:text-white">{event.club.name}</span>
            </Link>
          )}
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex-1 min-w-0 space-y-8"
          >
            {/* Event Info */}
            <Section title="Event Details">
              <div className="space-y-3">
                {event.startDate && (
                  <InfoRow icon={<Calendar size={15} />} label="Start">
                    {formatEventDate(event.startDate)}
                  </InfoRow>
                )}
                {event.endDate && (
                  <InfoRow icon={<Clock size={15} />} label="End">
                    {formatEventDate(event.endDate)}
                  </InfoRow>
                )}
                {event.durationHours && (
                  <InfoRow icon={<Clock size={15} />} label="Duration">
                    {event.durationHours} hours
                  </InfoRow>
                )}
                {event.locationType && (
                  <InfoRow icon={locationIcon[event.locationType] || <MapPin size={15} />} label="Location">
                    <span className="capitalize">{event.locationType}</span>
                    {event.location && <span className="text-gray-400"> — {event.location}</span>}
                    {event.locationType === 'online' && registration?.status === 'registered' && event.meetingLink && (
                      <a
                        href={event.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 text-cyan-400 hover:text-cyan-300 text-xs"
                      >
                        (Join Link)
                      </a>
                    )}
                  </InfoRow>
                )}
                {event.views !== undefined && (
                  <InfoRow icon={<Eye size={15} />} label="Views">
                    {event.views} views
                  </InfoRow>
                )}
              </div>
            </Section>

            {/* Tags */}
            {event.tags && event.tags.length > 0 && (
              <Section title="Tags">
                <div className="flex flex-wrap gap-2">
                  {event.tags.map((tag, i) => (
                    <span
                      key={i}
                      className={`px-3 py-1 rounded-lg text-xs font-medium ${typeColor.bg} ${typeColor.text} border ${typeColor.border}`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Section>
            )}

            {/* Description */}
            <Section title="About This Event">
              {event.isAIGeneratedDescription && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-400 text-[10px] font-medium mb-3">
                  <Sparkles size={10} /> AI Generated
                </div>
              )}
              <div className="prose prose-invert prose-sm max-w-none
                prose-p:text-gray-300 prose-p:leading-relaxed
                prose-headings:text-white prose-headings:font-clash
                prose-strong:text-white
                prose-a:text-cyan-400 prose-a:no-underline hover:prose-a:text-cyan-300
                prose-ul:text-gray-300 prose-ol:text-gray-300
                prose-code:text-violet-400 prose-code:bg-white/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md">
                <ReactMarkdown>{event.description || 'No description available.'}</ReactMarkdown>
              </div>
            </Section>

            {/* Organizers */}
            {event.organizers && event.organizers.length > 0 && (
              <Section title="Organizers">
                <div className="flex flex-wrap gap-3">
                  {event.organizers.map((org, i) => (
                    <div
                      key={org._id || i}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                    >
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-white/[0.06]">
                        {org.avatarUrl ? (
                          <img src={org.avatarUrl} alt={org.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold">
                            {org.name?.charAt(0)?.toUpperCase() || '?'}
                          </div>
                        )}
                      </div>
                      <span className="text-sm text-white font-medium">{org.name}</span>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Contact */}
            {event.contactPerson && (
              <Section title="Contact">
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2">
                  {event.contactPerson.name && (
                    <div className="flex items-center gap-2 text-sm text-white">
                      <User size={14} className="text-gray-500" /> {event.contactPerson.name}
                    </div>
                  )}
                  {event.contactPerson.email && (
                    <a
                      href={`mailto:${event.contactPerson.email}`}
                      className="flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300 transition-colors"
                    >
                      <Mail size={14} /> {event.contactPerson.email}
                    </a>
                  )}
                  {event.contactPerson.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Phone size={14} className="text-gray-500" /> {event.contactPerson.phone}
                    </div>
                  )}
                </div>
              </Section>
            )}

            {/* Feedback (if attended) */}
            {registration?.status === 'attended' && (
              <Section title="Your Feedback">
                <FeedbackForm
                  registrationId={registration._id}
                  existingFeedback={registration.feedback}
                  onSubmitted={refetchReg}
                />
              </Section>
            )}
          </motion.div>

          {/* Right Column — Sticky sidebar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="w-full lg:w-[360px] shrink-0 space-y-6"
          >
            <div className="lg:sticky lg:top-24 space-y-6">
              {/* Registration Card */}
              <RegistrationCard
                event={event}
                registration={registration}
                onRegistrationChange={handleRegistrationChange}
              />

              {/* Club card */}
              {event.club && (
                <Link
                  to={`/clubs/${event.club._id}`}
                  className="block p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/[0.06] shrink-0">
                      {event.club.logoUrl ? (
                        <img src={event.club.logoUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-lg">
                          {event.club.name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-white group-hover:text-white/90 transition-colors line-clamp-1">
                        {event.club.name}
                      </h4>
                      <p className="text-xs text-gray-500 capitalize">{event.club.category}</p>
                    </div>
                    <span className="text-xs text-gray-500 group-hover:text-violet-400 transition-colors">
                      View →
                    </span>
                  </div>
                </Link>
              )}

              {/* Share */}
              <button
                onClick={handleShare}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm text-gray-400 hover:bg-white/[0.06] hover:text-white transition-all"
              >
                {copied ? <Check size={15} className="text-emerald-400" /> : <Share2 size={15} />}
                {copied ? 'Link Copied!' : 'Share Event'}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────

const Section = ({ title, children }) => (
  <div>
    <h3 className="text-base font-semibold text-white mb-4">{title}</h3>
    {children}
  </div>
);

const InfoRow = ({ icon, label, children }) => (
  <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
    <span className="text-gray-500 mt-0.5 shrink-0">{icon}</span>
    <div className="text-sm">
      <span className="text-gray-500 mr-2">{label}:</span>
      <span className="text-white">{children}</span>
    </div>
  </div>
);

const DetailSkeleton = () => (
  <div className="pt-20">
    <div className="h-[420px] bg-white/[0.04] animate-pulse" />
    <div className="max-w-6xl mx-auto px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          <div className="h-6 w-48 bg-white/[0.06] rounded-lg animate-pulse" />
          <div className="space-y-3">
            <div className="h-12 w-full bg-white/[0.04] rounded-xl animate-pulse" />
            <div className="h-12 w-full bg-white/[0.04] rounded-xl animate-pulse" />
            <div className="h-12 w-full bg-white/[0.04] rounded-xl animate-pulse" />
          </div>
          <div className="h-6 w-32 bg-white/[0.06] rounded-lg animate-pulse" />
          <div className="space-y-2">
            <div className="h-4 w-full bg-white/[0.04] rounded animate-pulse" />
            <div className="h-4 w-5/6 bg-white/[0.04] rounded animate-pulse" />
            <div className="h-4 w-3/4 bg-white/[0.04] rounded animate-pulse" />
          </div>
        </div>
        <div className="w-full lg:w-[360px] shrink-0">
          <div className="h-64 rounded-2xl bg-white/[0.04] animate-pulse" />
        </div>
      </div>
    </div>
  </div>
);

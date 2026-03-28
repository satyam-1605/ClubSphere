import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart, UserPlus, UserMinus, Share2, ExternalLink, Instagram, Linkedin, Globe,
  Mail, Calendar, Users, Pin, AlertTriangle, ChevronLeft,
  Megaphone, Trophy, Clock, Loader2, Copy, Check, X
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/layout/Navbar';
import EventCardMini from '../components/clubs/EventCardMini';
import {
  useClubDetail, useClubEvents, useClubMembers, useClubAnnouncements,
  useFollowClub, useJoinClub
} from '../hooks/useClubs';
import {
  getCategoryColor, getStatusStyle, getRoleBadge,
  formatDate, formatRelativeDate, isClubAdmin
} from '../utils/helpers';

export default function ClubDetail() {
  const { clubId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const { club, meta, isLoading, error, refetch: refetchClub, setClub } = useClubDetail(clubId);
  const { events, isLoading: eventsLoading } = useClubEvents(clubId);
  const { members, isLoading: membersLoading } = useClubMembers(clubId);
  const { announcements, isLoading: announcementsLoading } = useClubAnnouncements(clubId);
  const { toggleFollow, isLoading: followLoading } = useFollowClub();
  const { joinClub, leaveClub, isLoading: joinLoading } = useJoinClub();

  const [isFollowing, setIsFollowing] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [copied, setCopied] = useState(false);
  const [eventFilter, setEventFilter] = useState('upcoming');

  // Sync from API response (not stale user object)
  useEffect(() => {
    setIsFollowing(meta.isFollowing);
    setIsMember(meta.isMember);
  }, [meta.isFollowing, meta.isMember]);

  // Handle 404
  useEffect(() => {
    if (!isLoading && error) {
      const timer = setTimeout(() => navigate('/clubs', { replace: true }), 3000);
      return () => clearTimeout(timer);
    }
  }, [isLoading, error, navigate]);

  const handleFollow = async () => {
    if (!isAuthenticated || followLoading) return;
    // Optimistic update — toggle state + count
    const wasFollowing = isFollowing;
    setIsFollowing(!wasFollowing);
    setClub(prev => prev ? { ...prev, followerCount: (prev.followerCount || 0) + (wasFollowing ? -1 : 1) } : prev);

    const result = await toggleFollow(club._id);
    if (!result.success) {
      // Revert on failure
      setIsFollowing(wasFollowing);
      setClub(prev => prev ? { ...prev, followerCount: (prev.followerCount || 0) + (wasFollowing ? 1 : -1) } : prev);
    }
  };

  const [joinPending, setJoinPending] = useState(false);

  const handleJoinLeave = async () => {
    if (!isAuthenticated || joinLoading) return;

    if (isMember) {
      // Leave
      setIsMember(false);
      setClub(prev => prev ? { ...prev, memberCount: Math.max((prev.memberCount || 1) - 1, 0) } : prev);
      const result = await leaveClub(club._id);
      if (!result.success) {
        setIsMember(true);
        setClub(prev => prev ? { ...prev, memberCount: (prev.memberCount || 0) + 1 } : prev);
      }
    } else {
      // Join — sends request, sets pending
      const result = await joinClub(club._id);
      if (result.success) {
        setJoinPending(true);
      }
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  // Body styles
  useEffect(() => {
    document.body.style.backgroundColor = '#0A0A0F';
    document.body.style.color = '#ffffff';
    return () => {
      document.body.style.backgroundColor = '';
      document.body.style.color = '';
    };
  }, []);

  const categoryColor = club ? getCategoryColor(club.category) : getCategoryColor('other');
  const statusStyle = club ? getStatusStyle(club.status) : getStatusStyle('active');
  const userIsAdmin = isClubAdmin(user, club);

  const filteredEvents = events.filter(e => {
    const isPast = e.date ? new Date(e.date) < new Date() : false;
    return eventFilter === 'upcoming' ? !isPast : isPast;
  });

  // Sort announcements: pinned first
  const sortedAnnouncements = [...announcements].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const activeMembers = members.filter(m => m.isActive !== false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] text-white">
        <Navbar />
        <DetailSkeleton />
      </div>
    );
  }

  if (error || !club) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] text-white">
        <Navbar />
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6 pt-28">
          <div className="w-20 h-20 rounded-2xl bg-red-500/10 flex items-center justify-center mb-6">
            <AlertTriangle size={36} className="text-red-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Club not found</h2>
          <p className="text-gray-500 mb-6">This club doesn't exist or has been removed. Redirecting...</p>
          <Link
            to="/clubs"
            className="px-6 py-2.5 rounded-xl bg-violet-500/15 text-violet-400 border border-violet-500/30 text-sm font-medium hover:bg-violet-500/25 transition-colors"
          >
            Browse Clubs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white selection:bg-violet-500/30">
      {/* Grain */}
      <div
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
      />

      <Navbar />

      {/* Status warning banner */}
      {club.status && club.status !== 'active' && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`fixed top-20 left-0 right-0 z-40 py-3 px-4 text-center text-sm font-medium
            ${club.status === 'suspended' ? 'bg-red-500/15 text-red-400 border-b border-red-500/20' :
            club.status === 'pending' ? 'bg-yellow-500/15 text-yellow-400 border-b border-yellow-500/20' :
            'bg-gray-500/15 text-gray-400 border-b border-gray-500/20'}`}
        >
          <AlertTriangle size={14} className="inline mr-2 relative -top-px" />
          This club is currently <strong>{club.status}</strong>.
          {club.status === 'suspended' && ' Access may be limited.'}
          {club.status === 'pending' && ' Awaiting approval from administration.'}
        </motion.div>
      )}

      {/* ───── Premium Banner ───── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative h-52 sm:h-64 md:h-80 lg:h-96 overflow-hidden"
      >
        {club.bannerUrl && club.bannerUrl.startsWith('http') ? (
          <img src={club.bannerUrl} alt="" className="w-full h-full object-cover scale-105" />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${categoryColor.gradient} opacity-20`} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/60 to-[#0A0A0F]/20" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F]/50 to-transparent h-28" />

        {/* Back */}
        <div className="absolute top-20 sm:top-24 left-4 sm:left-8 z-20">
          <Link to="/clubs" className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/30 backdrop-blur-xl border border-white/10 text-xs sm:text-sm text-white/80 hover:text-white hover:bg-black/50 transition-all">
            <ChevronLeft size={15} /> Clubs
          </Link>
        </div>

        {/* Actions overlay - bottom of banner */}
        <div className="absolute bottom-0 inset-x-0 z-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-4 flex items-end justify-between">
            {/* Club Identity */}
            <div className="flex items-end gap-4">
              <div className={`shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-[3px] border-[#0A0A0F] overflow-hidden bg-[#14141f] ring-2 ${categoryColor.ring} shadow-2xl shadow-black/50`}>
                {club.logoUrl && club.logoUrl.startsWith('http') ? (
                  <img src={club.logoUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className={`w-full h-full bg-gradient-to-br ${categoryColor.gradient} flex items-center justify-center text-white font-bold text-2xl sm:text-3xl`}>
                    {club.name?.charAt(0)?.toUpperCase()}
                  </div>
                )}
              </div>
              <div className="pb-1 hidden sm:block">
                <h1 className="text-2xl sm:text-3xl font-bold font-clash text-white drop-shadow-lg">{club.name}</h1>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${categoryColor.bg} ${categoryColor.text} border ${categoryColor.border} backdrop-blur-sm`}>{club.category}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${statusStyle.bg} ${statusStyle.text} backdrop-blur-sm`}>
                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${statusStyle.dot} mr-1`} />{club.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              {isAuthenticated && (
                <>
                  <button onClick={handleFollow} disabled={followLoading}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs sm:text-sm font-medium transition-all ${
                      isFollowing
                        ? 'bg-violet-500/25 border-violet-500/30 text-violet-300 hover:bg-red-500/20 hover:border-red-500/30 hover:text-red-400'
                        : 'bg-black/30 border-white/15 text-white/80 hover:bg-violet-500/20 hover:border-violet-500/30 hover:text-violet-300'
                    } disabled:opacity-50`}>
                    <Heart size={14} className={isFollowing ? 'fill-current' : ''} />
                    <span className="hidden sm:inline">{isFollowing ? 'Following' : 'Follow'}</span>
                  </button>
                  {club.status === 'active' && (
                    joinPending ? (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border border-amber-500/30 bg-amber-500/15 text-amber-300 text-xs sm:text-sm font-medium">
                        <Clock size={14} />
                        <span className="hidden sm:inline">Pending</span>
                      </span>
                    ) : (
                      <button onClick={handleJoinLeave} disabled={joinLoading}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs sm:text-sm font-medium transition-all ${
                          isMember
                            ? 'bg-emerald-500/25 border-emerald-500/30 text-emerald-300 hover:bg-red-500/20 hover:border-red-500/30 hover:text-red-400'
                            : 'bg-black/30 border-white/15 text-white/80 hover:bg-emerald-500/20 hover:border-emerald-500/30 hover:text-emerald-300'
                        } disabled:opacity-50`}>
                        {isMember ? <UserMinus size={14} /> : <UserPlus size={14} />}
                        <span className="hidden sm:inline">{isMember ? 'Leave' : 'Join'}</span>
                      </button>
                    )
                  )}
                </>
              )}
              <button onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/30 backdrop-blur-xl border border-white/15 text-xs sm:text-sm text-white/80 hover:text-white hover:bg-black/50 transition-all">
                {copied ? <Check size={14} className="text-emerald-400" /> : <Share2 size={14} />}
                <span className="hidden sm:inline">{copied ? 'Copied!' : 'Share'}</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ───── Club Header Info (below banner) ───── */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
        {/* Mobile-only name (hidden on sm+) */}
        <div className="sm:hidden mb-4">
          <h1 className="text-xl font-bold font-clash text-white">{club.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${categoryColor.bg} ${categoryColor.text} border ${categoryColor.border}`}>{club.category}</span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${statusStyle.bg} ${statusStyle.text}`}>
              <span className={`inline-block w-1.5 h-1.5 rounded-full ${statusStyle.dot} mr-1`} />{club.status}
            </span>
          </div>
        </div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap items-center gap-3 sm:gap-5 mb-6 sm:mb-8"
        >
          {[
            { icon: Users, value: club.memberCount || 0, label: 'Members' },
            { icon: Calendar, value: club.eventCount || 0, label: 'Events' },
            { icon: Heart, value: club.followerCount || 0, label: 'Followers' },
            ...(club.establishedYear ? [{ icon: Clock, value: club.establishedYear, label: 'Est.' }] : []),
          ].map((stat, i) => (
            <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.05]">
              <stat.icon size={13} className="text-gray-500" />
              <span className="text-sm text-white font-medium">{stat.value}</span>
              <span className="text-xs text-gray-500">{stat.label}</span>
            </div>
          ))}
        </motion.div>

        {/* ───── Premium Tabs ───── */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          <Tabs defaultValue="about" className="w-full">
            <TabsList className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-1 mb-8 w-full flex">
              {['about', 'events', 'members', 'announcements'].map(tab => (
                <TabsTrigger key={tab} value={tab} className="flex-1 data-active:bg-white/[0.08] data-active:text-white rounded-lg py-2 sm:py-2.5 text-gray-500 text-xs sm:text-sm font-medium transition-all capitalize">
                  {tab}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* ═══════════ ABOUT TAB ═══════════ */}
            <TabsContent value="about" className="space-y-8 pb-20">
              {/* Description */}
              <Section title="About">
                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{club.description}</p>
              </Section>

              {/* Tags */}
              {club.tags && club.tags.length > 0 && (
                <Section title="Tags">
                  <div className="flex flex-wrap gap-2">
                    {club.tags.map((tag, i) => (
                      <span
                        key={i}
                        className={`px-3 py-1 rounded-lg text-xs font-medium ${categoryColor.bg} ${categoryColor.text} border ${categoryColor.border}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </Section>
              )}

              {/* Core Team */}
              <Section title="Core Team">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {club.president && (
                    <TeamCard
                      person={club.president}
                      role="President"
                      roleStyle={getRoleBadge('president')}
                    />
                  )}
                  {club.vicePresident && (
                    <TeamCard
                      person={club.vicePresident}
                      role="Vice President"
                      roleStyle={getRoleBadge('vice_president')}
                    />
                  )}
                  {club.treasurer && (
                    <TeamCard
                      person={club.treasurer}
                      role="Treasurer"
                      roleStyle={getRoleBadge('treasurer')}
                    />
                  )}
                </div>
              </Section>

              {/* Faculty Advisor */}
              {club.facultyAdvisor && (
                <Section title="Faculty Advisor">
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                    <h4 className="text-white font-semibold mb-1">{club.facultyAdvisor.name}</h4>
                    {club.facultyAdvisor.department && (
                      <p className="text-gray-400 text-sm mb-1">{club.facultyAdvisor.department}</p>
                    )}
                    {club.facultyAdvisor.email && (
                      <a
                        href={`mailto:${club.facultyAdvisor.email}`}
                        className="inline-flex items-center gap-1.5 text-sm text-violet-400 hover:text-violet-300 transition-colors"
                      >
                        <Mail size={13} /> {club.facultyAdvisor.email}
                      </a>
                    )}
                  </div>
                </Section>
              )}

              {/* Contact & Social */}
              <Section title="Contact & Links">
                <div className="flex flex-wrap gap-3">
                  {club.contactEmail && (
                    <a
                      href={`mailto:${club.contactEmail}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm text-gray-300 hover:bg-white/[0.08] hover:text-white transition-all"
                    >
                      <Mail size={15} /> Email
                    </a>
                  )}
                  {club.socialLinks?.instagram && (
                    <a
                      href={club.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm text-gray-300 hover:bg-pink-500/10 hover:text-pink-400 hover:border-pink-500/20 transition-all"
                    >
                      <Instagram size={15} /> Instagram
                    </a>
                  )}
                  {club.socialLinks?.linkedin && (
                    <a
                      href={club.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm text-gray-300 hover:bg-blue-500/10 hover:text-blue-400 hover:border-blue-500/20 transition-all"
                    >
                      <Linkedin size={15} /> LinkedIn
                    </a>
                  )}
                  {club.socialLinks?.website && (
                    <a
                      href={club.socialLinks.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400 hover:border-cyan-500/20 transition-all"
                    >
                      <Globe size={15} /> Website
                    </a>
                  )}
                </div>
              </Section>
            </TabsContent>

            {/* ═══════════ EVENTS TAB ═══════════ */}
            <TabsContent value="events" className="pb-20">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Club Events</h3>
                <div className="flex gap-1 p-1 rounded-lg bg-white/[0.04] border border-white/[0.06]">
                  <button
                    onClick={() => setEventFilter('upcoming')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      eventFilter === 'upcoming'
                        ? 'bg-white/[0.08] text-white'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Upcoming
                  </button>
                  <button
                    onClick={() => setEventFilter('past')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      eventFilter === 'past'
                        ? 'bg-white/[0.08] text-white'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Past
                  </button>
                </div>
              </div>

              {eventsLoading ? (
                <div className="space-y-3">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="h-20 rounded-xl bg-white/[0.04] animate-pulse" />
                  ))}
                </div>
              ) : filteredEvents.length === 0 ? (
                <EmptyState
                  icon={<Calendar size={32} className="text-gray-600" />}
                  title={`No ${eventFilter} events`}
                  subtitle={eventFilter === 'upcoming' ? 'Stay tuned for future events!' : 'No past events recorded.'}
                />
              ) : (
                <div className="space-y-3">
                  {filteredEvents.map((event, i) => (
                    <EventCardMini key={event._id || i} event={event} index={i} />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* ═══════════ MEMBERS TAB ═══════════ */}
            <TabsContent value="members" className="pb-20">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">
                  Members
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    {activeMembers.length} Active
                  </span>
                </h3>
              </div>

              {membersLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {[0, 1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="h-32 rounded-xl bg-white/[0.04] animate-pulse" />
                  ))}
                </div>
              ) : activeMembers.length === 0 ? (
                <EmptyState
                  icon={<Users size={32} className="text-gray-600" />}
                  title="No members yet"
                  subtitle="Be the first to join this club!"
                />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {activeMembers.map((member, i) => {
                    const roleBadge = getRoleBadge(member.role);
                    return (
                      <motion.div
                        key={member.user?._id || i}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: i * 0.04 }}
                        className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center hover:bg-white/[0.05] transition-all"
                      >
                        <div className="w-14 h-14 mx-auto mb-3 rounded-full overflow-hidden bg-white/[0.06] border-2 border-white/[0.08]">
                          {member.user?.avatarUrl ? (
                            <img src={member.user.avatarUrl} alt={member.user?.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-lg font-bold">
                              {member.user?.name?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                          )}
                        </div>
                        <h4 className="text-sm font-semibold text-white line-clamp-1 mb-0.5">
                          {member.user?.name || 'Unknown'}
                        </h4>
                        {member.user?.department && (
                          <p className="text-[11px] text-gray-500 mb-2 line-clamp-1">{member.user.department}</p>
                        )}
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${roleBadge.bg} ${roleBadge.text} border ${roleBadge.border}`}>
                          {roleBadge.label}
                        </span>
                        {userIsAdmin && member.role !== 'president' && (
                          <div className="mt-2 pt-2 border-t border-white/[0.06] flex gap-1 justify-center">
                            <button className="px-2 py-1 rounded text-[10px] text-gray-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] transition-all">
                              Role
                            </button>
                            <button className="px-2 py-1 rounded text-[10px] text-red-400 hover:text-red-300 bg-red-500/5 hover:bg-red-500/10 transition-all">
                              Remove
                            </button>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            {/* ═══════════ ANNOUNCEMENTS TAB ═══════════ */}
            <TabsContent value="announcements" className="pb-20">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Announcements</h3>
              </div>

              {announcementsLoading ? (
                <div className="space-y-4">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="h-24 rounded-xl bg-white/[0.04] animate-pulse" />
                  ))}
                </div>
              ) : sortedAnnouncements.length === 0 ? (
                <EmptyState
                  icon={<Megaphone size={32} className="text-gray-600" />}
                  title="No announcements"
                  subtitle="Check back later for updates from this club."
                />
              ) : (
                <div className="space-y-4">
                  {sortedAnnouncements.map((ann, i) => (
                    <motion.div
                      key={ann._id || i}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: i * 0.06 }}
                      className={`p-5 rounded-xl bg-white/[0.03] border transition-all
                        ${ann.type === 'important'
                          ? 'border-red-500/20 bg-red-500/[0.02]'
                          : 'border-white/[0.06]'
                        }
                        ${ann.isPinned ? 'ring-1 ring-amber-500/20' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          {ann.isPinned && (
                            <Pin size={14} className="shrink-0 text-amber-400" />
                          )}
                          <h4 className="text-sm font-semibold text-white line-clamp-1">
                            {ann.title}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {ann.type && (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase
                              ${ann.type === 'important'
                                ? 'bg-red-500/15 text-red-400'
                                : 'bg-gray-500/15 text-gray-400'
                              }`}>
                              {ann.type}
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-gray-400 leading-relaxed mb-2 whitespace-pre-wrap">
                        {ann.content}
                      </p>
                      <span className="text-xs text-gray-600">
                        {formatRelativeDate(ann.createdAt)}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}

// ─── Helper sub-components ────────────────────────────────────────

const Section = ({ title, children }) => (
  <div>
    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
      {title}
    </h3>
    {children}
  </div>
);

const TeamCard = ({ person, role, roleStyle }) => (
  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center gap-4 hover:bg-white/[0.05] transition-all">
    <div className="w-12 h-12 rounded-full overflow-hidden bg-white/[0.06] shrink-0">
      {person.avatarUrl ? (
        <img src={person.avatarUrl} alt={person.name} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-lg">
          {person.name?.charAt(0)?.toUpperCase() || '?'}
        </div>
      )}
    </div>
    <div className="flex-1 min-w-0">
      <h4 className="text-sm font-semibold text-white line-clamp-1">{person.name}</h4>
      <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${roleStyle.bg} ${roleStyle.text} border ${roleStyle.border}`}>
        {role}
      </span>
    </div>
  </div>
);

const EmptyState = ({ icon, title, subtitle }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    className="text-center py-16"
  >
    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
      {icon}
    </div>
    <h4 className="text-base font-semibold text-white mb-1">{title}</h4>
    <p className="text-sm text-gray-500">{subtitle}</p>
  </motion.div>
);

const DetailSkeleton = () => (
  <div className="pt-20">
    {/* Banner */}
    <div className="h-80 bg-white/[0.04] animate-pulse" />

    <div className="max-w-5xl mx-auto px-6 -mt-20 space-y-6">
      {/* Header skeleton */}
      <div className="flex items-end gap-5">
        <div className="w-28 h-28 rounded-2xl bg-white/[0.08] animate-pulse shrink-0" />
        <div className="flex-1 space-y-3 pb-2">
          <div className="h-8 w-48 bg-white/[0.06] rounded-lg animate-pulse" />
          <div className="h-4 w-64 bg-white/[0.04] rounded animate-pulse" />
        </div>
      </div>

      {/* Tabs skeleton */}
      <div className="h-12 rounded-xl bg-white/[0.04] animate-pulse" />
      <div className="space-y-4">
        <div className="h-4 w-full bg-white/[0.04] rounded animate-pulse" />
        <div className="h-4 w-3/4 bg-white/[0.04] rounded animate-pulse" />
        <div className="h-4 w-5/6 bg-white/[0.04] rounded animate-pulse" />
      </div>
    </div>
  </div>
);

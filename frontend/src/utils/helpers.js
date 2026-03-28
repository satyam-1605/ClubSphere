import { format, formatDistanceToNow, isAfter, isBefore } from 'date-fns';

/**
 * Category color system
 * Returns Tailwind classes for bg, text, border, glow, and dot colors
 */
const CATEGORY_COLORS = {
  technical: {
    bg: 'bg-violet-500/15',
    text: 'text-violet-400',
    border: 'border-violet-500/30',
    glow: 'shadow-violet-500/20',
    dot: 'bg-violet-500',
    ring: 'ring-violet-500/30',
    gradient: 'from-violet-500 to-violet-700',
  },
  cultural: {
    bg: 'bg-pink-500/15',
    text: 'text-pink-400',
    border: 'border-pink-500/30',
    glow: 'shadow-pink-500/20',
    dot: 'bg-pink-500',
    ring: 'ring-pink-500/30',
    gradient: 'from-pink-500 to-pink-700',
  },
  sports: {
    bg: 'bg-cyan-500/15',
    text: 'text-cyan-400',
    border: 'border-cyan-500/30',
    glow: 'shadow-cyan-500/20',
    dot: 'bg-cyan-500',
    ring: 'ring-cyan-500/30',
    gradient: 'from-cyan-500 to-cyan-700',
  },
  literary: {
    bg: 'bg-amber-500/15',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
    glow: 'shadow-amber-500/20',
    dot: 'bg-amber-500',
    ring: 'ring-amber-500/30',
    gradient: 'from-amber-500 to-amber-700',
  },
  entrepreneurship: {
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-400',
    border: 'border-emerald-500/30',
    glow: 'shadow-emerald-500/20',
    dot: 'bg-emerald-500',
    ring: 'ring-emerald-500/30',
    gradient: 'from-emerald-500 to-emerald-700',
  },
  social: {
    bg: 'bg-orange-500/15',
    text: 'text-orange-400',
    border: 'border-orange-500/30',
    glow: 'shadow-orange-500/20',
    dot: 'bg-orange-500',
    ring: 'ring-orange-500/30',
    gradient: 'from-orange-500 to-orange-700',
  },
  other: {
    bg: 'bg-gray-500/15',
    text: 'text-gray-400',
    border: 'border-gray-500/30',
    glow: 'shadow-gray-500/20',
    dot: 'bg-gray-500',
    ring: 'ring-gray-500/30',
    gradient: 'from-gray-500 to-gray-700',
  },
};

export const getCategoryColor = (category) => {
  const key = category?.toLowerCase() || 'other';
  return CATEGORY_COLORS[key] || CATEGORY_COLORS.other;
};

export const CATEGORIES = [
  { value: 'all', label: 'All Clubs' },
  { value: 'technical', label: 'Technical' },
  { value: 'cultural', label: 'Cultural' },
  { value: 'sports', label: 'Sports' },
  { value: 'literary', label: 'Literary' },
  { value: 'entrepreneurship', label: 'Entrepreneurship' },
  { value: 'social', label: 'Social' },
  { value: 'other', label: 'Other' },
];

export const SORT_OPTIONS = [
  { value: 'followers', label: 'Most Followers' },
  { value: 'events', label: 'Most Events' },
  { value: 'newest', label: 'Newest' },
];

/**
 * Format a date string for display
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    return format(new Date(dateStr), 'MMM dd, yyyy');
  } catch {
    return dateStr;
  }
};

/**
 * Format a date as relative time ("2 hours ago")
 */
export const formatRelativeDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  } catch {
    return dateStr;
  }
};

/**
 * Format date for event cards with time
 */
export const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  try {
    return format(new Date(dateStr), 'MMM dd, yyyy • h:mm a');
  } catch {
    return dateStr;
  }
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text, maxLen = 100) => {
  if (!text) return '';
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen).trim() + '...';
};

/**
 * Status badge styling
 */
export const getStatusStyle = (status) => {
  switch (status?.toLowerCase()) {
    case 'active':
      return { bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-500' };
    case 'inactive':
      return { bg: 'bg-gray-500/15', text: 'text-gray-400', dot: 'bg-gray-500' };
    case 'suspended':
      return { bg: 'bg-red-500/15', text: 'text-red-400', dot: 'bg-red-500' };
    case 'pending':
      return { bg: 'bg-yellow-500/15', text: 'text-yellow-400', dot: 'bg-yellow-500' };
    default:
      return { bg: 'bg-gray-500/15', text: 'text-gray-400', dot: 'bg-gray-500' };
  }
};

/**
 * Role badge styling for members
 */
export const getRoleBadge = (role) => {
  switch (role?.toLowerCase()) {
    case 'president':
      return { bg: 'bg-yellow-500/15', text: 'text-yellow-400', border: 'border-yellow-500/30', label: 'President' };
    case 'vice_president':
      return { bg: 'bg-gray-300/15', text: 'text-gray-300', border: 'border-gray-300/30', label: 'Vice President' };
    case 'treasurer':
      return { bg: 'bg-amber-600/15', text: 'text-amber-500', border: 'border-amber-600/30', label: 'Treasurer' };
    case 'core_member':
      return { bg: 'bg-violet-500/15', text: 'text-violet-400', border: 'border-violet-500/30', label: 'Core Member' };
    case 'volunteer':
      return { bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/30', label: 'Volunteer' };
    case 'member':
    default:
      return { bg: 'bg-gray-500/15', text: 'text-gray-400', border: 'border-gray-500/30', label: 'Member' };
  }
};

/**
 * Check if a user is a club admin (president or core member)
 */
export const isClubAdmin = (user, club) => {
  if (!user || !club) return false;
  const userId = user._id || user.id;
  
  // Check if user is the president
  if (club.president?._id === userId || club.president?.id === userId) return true;
  
  // Check if user is a core member
  const member = club.members?.find(
    (m) => (m.user?._id === userId || m.user?.id === userId)
  );
  return member?.role === 'president' || member?.role === 'core_member';
};

/**
 * Check if user is following a club
 */
export const isFollowingClub = (user, clubId) => {
  if (!user || !clubId) return false;
  return user.clubsFollowing?.includes(clubId) || false;
};

/**
 * Check if user is a member of a club
 */
export const isClubMember = (user, club) => {
  if (!user || !club) return false;
  const userId = user._id || user.id;
  return club.members?.some(
    (m) => (m.user?._id === userId || m.user?.id === userId) && m.isActive
  ) || false;
};

// ═══════════════════════════════════════════════════════════════════
// EVENT HELPERS
// ═══════════════════════════════════════════════════════════════════

const EVENT_TYPE_COLORS = {
  workshop: {
    bg: 'bg-violet-500/15', text: 'text-violet-400', border: 'border-violet-500/30',
    glow: 'shadow-violet-500/20', gradient: 'from-violet-500 to-violet-700',
  },
  competition: {
    bg: 'bg-pink-500/15', text: 'text-pink-400', border: 'border-pink-500/30',
    glow: 'shadow-pink-500/20', gradient: 'from-pink-500 to-pink-700',
  },
  hackathon: {
    bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/30',
    glow: 'shadow-cyan-500/20', gradient: 'from-cyan-500 to-cyan-700',
  },
  seminar: {
    bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30',
    glow: 'shadow-amber-500/20', gradient: 'from-amber-500 to-amber-700',
  },
  conference: {
    bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30',
    glow: 'shadow-emerald-500/20', gradient: 'from-emerald-500 to-emerald-700',
  },
  cultural: {
    bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30',
    glow: 'shadow-orange-500/20', gradient: 'from-orange-500 to-orange-700',
  },
  sports: {
    bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/30',
    glow: 'shadow-red-500/20', gradient: 'from-red-500 to-red-700',
  },
  talk: {
    bg: 'bg-indigo-500/15', text: 'text-indigo-400', border: 'border-indigo-500/30',
    glow: 'shadow-indigo-500/20', gradient: 'from-indigo-500 to-indigo-700',
  },
  other: {
    bg: 'bg-gray-500/15', text: 'text-gray-400', border: 'border-gray-500/30',
    glow: 'shadow-gray-500/20', gradient: 'from-gray-500 to-gray-700',
  },
};

export const getEventTypeColor = (type) => {
  const key = type?.toLowerCase() || 'other';
  return EVENT_TYPE_COLORS[key] || EVENT_TYPE_COLORS.other;
};

export const EVENT_TYPES = [
  { value: 'all', label: 'All Types' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'competition', label: 'Competition' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'seminar', label: 'Seminar' },
  { value: 'conference', label: 'Conference' },
  { value: 'talk', label: 'Talk' },
  { value: 'cultural', label: 'Cultural' },
  { value: 'sports', label: 'Sports' },
  { value: 'other', label: 'Other' },
];

export const EVENT_CATEGORIES = [
  { value: 'all', label: 'All Categories' },
  { value: 'technical', label: 'Technical' },
  { value: 'cultural', label: 'Cultural' },
  { value: 'sports', label: 'Sports' },
  { value: 'literary', label: 'Literary' },
  { value: 'social', label: 'Social' },
  { value: 'entrepreneurship', label: 'Entrepreneurship' },
];

export const LOCATION_TYPES = [
  { value: 'all', label: 'All Locations' },
  { value: 'physical', label: '📍 Physical' },
  { value: 'online', label: '🌐 Online' },
  { value: 'hybrid', label: '🔀 Hybrid' },
];

/**
 * Event status badge styling
 */
export const getEventStatusStyle = (status) => {
  switch (status?.toLowerCase()) {
    case 'published':
      return { bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-500', label: 'Published' };
    case 'ongoing':
      return { bg: 'bg-cyan-500/15', text: 'text-cyan-400', dot: 'bg-cyan-500', label: 'Ongoing', pulse: true };
    case 'completed':
      return { bg: 'bg-gray-500/15', text: 'text-gray-400', dot: 'bg-gray-500', label: 'Completed' };
    case 'cancelled':
      return { bg: 'bg-red-500/15', text: 'text-red-400', dot: 'bg-red-500', label: 'Cancelled' };
    case 'draft':
      return { bg: 'bg-gray-500/15', text: 'text-gray-500', dot: 'bg-gray-600', label: 'Draft' };
    default:
      return { bg: 'bg-gray-500/15', text: 'text-gray-400', dot: 'bg-gray-500', label: status || 'Unknown' };
  }
};

/**
 * Registration status badge styling
 */
export const getRegStatusStyle = (status) => {
  switch (status?.toLowerCase()) {
    case 'registered':
      return { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30', label: '✅ Registered' };
    case 'waitlisted':
      return { bg: 'bg-yellow-500/15', text: 'text-yellow-400', border: 'border-yellow-500/30', label: '⏳ Waitlisted' };
    case 'cancelled':
      return { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/30', label: 'Cancelled' };
    case 'attended':
      return { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/30', label: '✓ Attended' };
    default:
      return { bg: 'bg-gray-500/15', text: 'text-gray-400', border: 'border-gray-500/30', label: status || '' };
  }
};

/**
 * Format event date for display: "Monday, 24 March 2025 | 10:00 AM"
 */
export const formatEventDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    return format(new Date(dateStr), "EEEE, dd MMMM yyyy | h:mm a");
  } catch {
    return dateStr;
  }
};

/**
 * Get countdown object until a target date
 * Returns { days, hours, minutes, expired }
 */
export const getTimeUntil = (dateStr) => {
  if (!dateStr) return { days: 0, hours: 0, minutes: 0, expired: true };
  try {
    const target = new Date(dateStr);
    const now = new Date();
    const diff = target - now;
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, expired: true };
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return { days, hours, minutes, expired: false };
  } catch {
    return { days: 0, hours: 0, minutes: 0, expired: true };
  }
};

/**
 * Get seats info text
 */
export const getSeatsInfo = (event) => {
  if (!event.capacity) return { text: 'Unlimited seats', color: 'text-gray-400', full: false };
  const left = event.capacity - (event.currentRegistrations || 0);
  if (left <= 0) return { text: 'Full', color: 'text-red-400', full: true };
  if (left <= 10) return { text: `${left} seats left`, color: 'text-amber-400', full: false };
  return { text: `${left} seats left`, color: 'text-emerald-400', full: false };
};


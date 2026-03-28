import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Users, Calendar, Heart, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFollowClub } from '../../hooks/useClubs';
import { getCategoryColor, truncateText, isFollowingClub } from '../../utils/helpers';

const ClubCard = ({ club, index = 0, onFollowChange }) => {
  const { user, isAuthenticated } = useAuth();
  const { toggleFollow, isLoading: isFollowLoading } = useFollowClub();
  const [isFollowing, setIsFollowing] = useState(() => isFollowingClub(user, club._id));
  const cc = getCategoryColor(club.category);

  const handleFollow = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated || isFollowLoading) return;
    setIsFollowing((prev) => !prev);
    const result = await toggleFollow(club._id);
    if (!result.success) setIsFollowing((prev) => !prev);
    onFollowChange?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Link to={`/clubs/${club._id}`} className="block group h-full">
        <div className="relative h-full flex flex-col rounded-2xl overflow-hidden border border-white/[0.06] bg-white/[0.02] transition-all duration-500 hover:border-white/[0.12] hover:bg-white/[0.04] hover:shadow-2xl hover:shadow-black/20 hover:-translate-y-1.5">

          {/* Banner */}
          <div className="relative h-28 sm:h-32 overflow-hidden">
            {club.bannerUrl && club.bannerUrl.startsWith('http') ? (
              <img src={club.bannerUrl} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            ) : (
              <div className={`w-full h-full bg-gradient-to-br ${cc.gradient} opacity-30`} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/50 to-transparent" />

            {/* Category badge */}
            <div className="absolute top-3 left-3">
              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${cc.bg} ${cc.text} border ${cc.border} backdrop-blur-sm`}>
                {club.category}
              </span>
            </div>

            {/* Follow button */}
            {isAuthenticated && (
              <button
                onClick={handleFollow}
                disabled={isFollowLoading}
                className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm border transition-all duration-300 ${
                  isFollowing
                    ? 'bg-violet-500/20 border-violet-500/30 text-violet-400'
                    : 'bg-black/20 border-white/10 text-white/60 hover:text-white hover:border-white/30'
                } disabled:opacity-50`}
              >
                <Heart size={14} className={isFollowing ? 'fill-current' : ''} />
              </button>
            )}
          </div>

          {/* Logo */}
          <div className="relative px-4 sm:px-5 -mt-6">
            <div className={`w-12 h-12 rounded-xl border-2 border-[#0A0A0F] overflow-hidden bg-[#14141f] ring-2 ${cc.ring} shadow-lg`}>
              {club.logoUrl && club.logoUrl.startsWith('http') ? (
                <img src={club.logoUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${cc.gradient} flex items-center justify-center text-white font-bold text-lg`}>
                  {club.name?.charAt(0)?.toUpperCase()}
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 flex flex-col flex-1">
            <h3 className="text-base font-semibold text-white leading-tight line-clamp-1 mb-1 group-hover:text-white/90 transition-colors">
              {club.name}
            </h3>

            <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-3">
              {truncateText(club.description, 100)}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-1 mb-3">
              {club.tags && club.tags.length > 0 ? (
                club.tags.slice(0, 3).map((tag, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.04] text-gray-400 border border-white/[0.06]">
                    {tag}
                  </span>
                ))
              ) : (
                <span className="text-[10px] text-gray-600">No tags</span>
              )}
            </div>

            {/* Stats — pushed to bottom */}
            <div className="flex items-center justify-between text-[11px] text-gray-500 pt-3 border-t border-white/[0.06] mt-auto">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1"><Users size={11} /> {club.memberCount || 0}</span>
                <span className="flex items-center gap-1"><Calendar size={11} /> {club.eventCount || 0}</span>
                <span className="flex items-center gap-1"><Heart size={11} /> {club.followerCount || 0}</span>
              </div>
              <span className="flex items-center gap-1 text-white/0 group-hover:text-gray-400 transition-all duration-300">
                View <ArrowUpRight size={11} />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ClubCard;

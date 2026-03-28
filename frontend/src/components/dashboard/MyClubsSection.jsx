import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Building2, Users, CalendarDays, ChevronRight, LogOut, UserPlus
} from 'lucide-react';
import { useMyClubs } from '../../hooks/useDashboard';
import { useFollowClub, useJoinClub } from '../../hooks/useClubs';
import { getCategoryColor, getRoleBadge } from '../../utils/helpers';

const MyClubsSection = () => {
  const { memberClubs, followingClubs, isLoading, refetch } = useMyClubs();

  return (
    <div className="space-y-10">
      {/* Member clubs */}
      <div>
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Building2 size={18} className="text-violet-400" />
          Clubs I'm a Member Of
          {!isLoading && <span className="text-xs text-gray-500">({memberClubs.length})</span>}
        </h3>

        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map(i => <div key={i} className="h-20 rounded-xl bg-white/[0.04] animate-pulse" />)}
          </div>
        ) : memberClubs.length === 0 ? (
          <EmptyState
            text="Not a member of any clubs yet"
            sub="Join a club to collaborate with peers"
            link="/clubs"
            linkText="Explore Clubs"
          />
        ) : (
          <div className="space-y-3">
            {memberClubs.map((item, i) => {
              const club = item.club || item;
              const role = item.role || 'member';
              return <MemberClubCard key={club._id || i} club={club} role={role} index={i} onRefetch={refetch} />;
            })}
          </div>
        )}
      </div>

      {/* Following clubs */}
      <div>
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Users size={18} className="text-cyan-400" />
          Clubs I Follow
          {!isLoading && <span className="text-xs text-gray-500">({followingClubs.length})</span>}
        </h3>

        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map(i => <div key={i} className="h-20 rounded-xl bg-white/[0.04] animate-pulse" />)}
          </div>
        ) : followingClubs.length === 0 ? (
          <EmptyState
            text="Not following any clubs"
            sub="Follow clubs to stay updated on their events"
            link="/clubs"
            linkText="Explore Clubs"
          />
        ) : (
          <div className="space-y-3">
            {followingClubs.map((club, i) => (
              <FollowingClubCard key={club._id || i} club={club} index={i} onRefetch={refetch} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const MemberClubCard = ({ club, role, index, onRefetch }) => {
  const cc = getCategoryColor(club.category);
  const roleBadge = getRoleBadge(role);
  const [leaving, setLeaving] = useState(false);

  const handleLeave = async (e) => {
    e.preventDefault();
    setLeaving(true);
    try {
      const { default: api } = await import('../../api/axios');
      await api.post(`/clubs/${club._id}/leave`);
      onRefetch();
    } catch { /* ignore */ }
    setLeaving(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link
        to={`/clubs/${club._id}`}
        className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-all group"
      >
        <div className={`w-12 h-12 rounded-xl overflow-hidden bg-white/[0.06] shrink-0 ring-1 ${cc.ring}`}>
          {club.logoUrl ? (
            <img src={club.logoUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${cc.gradient} flex items-center justify-center text-white font-bold`}>
              {club.name?.charAt(0)}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-white line-clamp-1">{club.name}</h4>
          <div className="flex items-center gap-2 mt-1">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${cc.bg} ${cc.text}`}>{club.category}</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${roleBadge.bg} ${roleBadge.text} ${roleBadge.border}`}>{roleBadge.label}</span>
          </div>
        </div>
        <div className="shrink-0 flex items-center gap-2" onClick={(e) => e.preventDefault()}>
          <button
            onClick={handleLeave}
            disabled={leaving}
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-red-400 bg-red-500/[0.06] border border-red-500/15 hover:bg-red-500/10 transition-all disabled:opacity-50"
          >
            {leaving ? '...' : 'Leave'}
          </button>
        </div>
        <ChevronRight size={16} className="text-gray-600 shrink-0" />
      </Link>
    </motion.div>
  );
};

const FollowingClubCard = ({ club, index, onRefetch }) => {
  const cc = getCategoryColor(club.category);
  const { toggleFollow, isLoading: followLoading } = useFollowClub();
  const [joining, setJoining] = useState(false);

  const handleUnfollow = async (e) => {
    e.preventDefault();
    await toggleFollow(club._id);
    onRefetch();
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setJoining(true);
    try {
      const { default: api } = await import('../../api/axios');
      await api.post(`/clubs/${club._id}/join`);
      onRefetch();
    } catch { /* ignore */ }
    setJoining(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link
        to={`/clubs/${club._id}`}
        className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-all group"
      >
        <div className={`w-12 h-12 rounded-xl overflow-hidden bg-white/[0.06] shrink-0 ring-1 ${cc.ring}`}>
          {club.logoUrl ? (
            <img src={club.logoUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${cc.gradient} flex items-center justify-center text-white font-bold`}>
              {club.name?.charAt(0)}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-white line-clamp-1">{club.name}</h4>
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${cc.bg} ${cc.text}`}>{club.category}</span>
        </div>
        <div className="shrink-0 flex items-center gap-2" onClick={(e) => e.preventDefault()}>
          <button
            onClick={handleJoin}
            disabled={joining}
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-cyan-400 bg-cyan-500/[0.06] border border-cyan-500/15 hover:bg-cyan-500/10 transition-all disabled:opacity-50"
          >
            <UserPlus size={12} className="inline mr-1" />
            {joining ? '...' : 'Join'}
          </button>
          <button
            onClick={handleUnfollow}
            disabled={followLoading}
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-gray-400 bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08] transition-all disabled:opacity-50"
          >
            Unfollow
          </button>
        </div>
      </Link>
    </motion.div>
  );
};

const EmptyState = ({ text, sub, link, linkText }) => (
  <div className="text-center py-12 rounded-xl bg-white/[0.02] border border-white/[0.04]">
    <Building2 size={28} className="mx-auto text-gray-600 mb-3" />
    <p className="text-sm text-gray-400 font-medium">{text}</p>
    <p className="text-xs text-gray-500 mt-1">{sub}</p>
    {link && (
      <Link to={link} className="inline-block mt-3 text-xs text-violet-400 hover:text-violet-300">
        {linkText} →
      </Link>
    )}
  </div>
);

export default MyClubsSection;

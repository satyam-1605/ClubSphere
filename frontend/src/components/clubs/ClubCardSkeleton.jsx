import React from 'react';
import { motion } from 'framer-motion';

const ClubCardSkeleton = ({ index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="rounded-2xl overflow-hidden border border-white/[0.06] bg-white/[0.03]"
    >
      {/* Banner skeleton */}
      <div className="h-36 bg-white/[0.04] animate-pulse" />

      {/* Logo skeleton */}
      <div className="relative px-5 -mt-8">
        <div className="w-16 h-16 rounded-full bg-white/[0.08] border-[3px] border-[#0A0A0F] animate-pulse" />
      </div>

      {/* Content skeleton */}
      <div className="px-5 pb-5 pt-3 space-y-3">
        {/* Title + badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="h-5 w-32 bg-white/[0.06] rounded-md animate-pulse" />
          <div className="h-5 w-16 bg-white/[0.06] rounded-full animate-pulse" />
        </div>

        {/* Description lines */}
        <div className="space-y-2">
          <div className="h-3.5 w-full bg-white/[0.04] rounded animate-pulse" />
          <div className="h-3.5 w-3/4 bg-white/[0.04] rounded animate-pulse" />
        </div>

        {/* Tags */}
        <div className="flex gap-1.5">
          <div className="h-5 w-14 bg-white/[0.04] rounded-md animate-pulse" />
          <div className="h-5 w-12 bg-white/[0.04] rounded-md animate-pulse" />
          <div className="h-5 w-16 bg-white/[0.04] rounded-md animate-pulse" />
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 pt-3 border-t border-white/[0.06]">
          <div className="h-4 w-16 bg-white/[0.04] rounded animate-pulse" />
          <div className="h-4 w-14 bg-white/[0.04] rounded animate-pulse" />
          <div className="h-4 w-18 bg-white/[0.04] rounded animate-pulse" />
        </div>

        {/* Button */}
        <div className="h-10 w-full bg-white/[0.06] rounded-xl animate-pulse" />
      </div>
    </motion.div>
  );
};

export default ClubCardSkeleton;

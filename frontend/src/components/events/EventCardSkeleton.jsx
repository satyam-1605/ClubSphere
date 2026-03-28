import React from 'react';
import { motion } from 'framer-motion';

const EventCardSkeleton = ({ index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="relative h-72 sm:h-80 md:h-[380px] rounded-2xl overflow-hidden border border-white/[0.06] bg-white/[0.03]"
    >
      {/* Poster skeleton */}
      <div className="absolute inset-0 bg-white/[0.04] animate-pulse" />

      {/* Top badges */}
      <div className="relative flex items-start justify-between p-4 z-10">
        <div className="h-6 w-20 bg-white/[0.08] rounded-lg animate-pulse" />
        <div className="w-14 h-14 bg-white/[0.08] rounded-xl animate-pulse" />
      </div>

      {/* Bottom content */}
      <div className="absolute inset-x-0 bottom-0 p-5 z-10 space-y-3">
        <div className="h-6 w-3/4 bg-white/[0.08] rounded animate-pulse" />
        <div className="h-4 w-1/2 bg-white/[0.06] rounded animate-pulse" />
        <div className="flex gap-3">
          <div className="h-4 w-16 bg-white/[0.05] rounded animate-pulse" />
          <div className="h-4 w-20 bg-white/[0.05] rounded animate-pulse" />
        </div>
        <div className="pt-2 border-t border-white/[0.08]">
          <div className="h-6 w-28 bg-white/[0.06] rounded-full animate-pulse" />
        </div>
      </div>
    </motion.div>
  );
};

export default EventCardSkeleton;

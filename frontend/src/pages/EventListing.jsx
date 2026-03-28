import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles, X, ChevronDown, Loader2, CalendarDays, History, Radio } from 'lucide-react';
import { useDebouncedCallback } from 'use-debounce';
import { Navbar } from '../components/layout/Navbar';
import EventCard from '../components/events/EventCard';
import EventCardSkeleton from '../components/events/EventCardSkeleton';
import { useEvents } from '../hooks/useEvents';
import { EVENT_TYPES, EVENT_CATEGORIES, LOCATION_TYPES } from '../utils/helpers';

export default function EventListing() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [mode, setMode] = useState(searchParams.get('mode') || 'upcoming');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [activeType, setActiveType] = useState(searchParams.get('type') || 'all');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all');
  const [activeLocation, setActiveLocation] = useState(searchParams.get('location') || 'all');
  const [showFilters, setShowFilters] = useState(false);

  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const debouncedSearchCallback = useDebouncedCallback((value) => {
    setDebouncedSearch(value);
  }, 400);

  const { events, pagination, isLoading, error, loadMore, hasMore } = useEvents({
    mode,
    type: activeType,
    category: activeCategory,
    search: debouncedSearch,
    locationType: activeLocation,
  });

  // Sync filters to URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (mode !== 'upcoming') params.set('mode', mode);
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (activeType !== 'all') params.set('type', activeType);
    if (activeCategory !== 'all') params.set('category', activeCategory);
    if (activeLocation !== 'all') params.set('location', activeLocation);
    setSearchParams(params, { replace: true });
  }, [mode, debouncedSearch, activeType, activeCategory, activeLocation, setSearchParams]);

  const handleSearchChange = (e) => {
    setSearchInput(e.target.value);
    debouncedSearchCallback(e.target.value);
  };

  const clearSearch = () => {
    setSearchInput('');
    setDebouncedSearch('');
  };

  const clearAllFilters = () => {
    clearSearch();
    setActiveType('all');
    setActiveCategory('all');
    setActiveLocation('all');
  };

  const hasActiveFilters = debouncedSearch || activeType !== 'all' || activeCategory !== 'all' || activeLocation !== 'all';

  // Body styles
  useEffect(() => {
    document.body.style.backgroundColor = '#0A0A0F';
    document.body.style.color = '#ffffff';
    return () => {
      document.body.style.backgroundColor = '';
      document.body.style.color = '';
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white selection:bg-violet-500/30">
      {/* Grain */}
      <div
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
      />

      {/* Ambient glow */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-600/8 rounded-full blur-[128px]" />
        <div className="absolute top-1/2 -left-32 w-80 h-80 bg-cyan-500/6 rounded-full blur-[128px]" />
        <div className="absolute bottom-20 right-1/4 w-72 h-72 bg-pink-500/5 rounded-full blur-[128px]" />
      </div>

      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm font-medium mb-6"
          >
            <Sparkles size={14} />
            <span>{pagination.total || '—'} Events</span>
          </motion.div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-clash mb-4">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-gray-400">
              {mode === 'upcoming' ? 'Upcoming ' : mode === 'ongoing' ? 'Happening ' : 'Past '}
            </span>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-cyan-400 to-pink-400">
              {mode === 'ongoing' ? 'Now' : 'Events'}
            </span>
          </h1>

          {/* Mode toggle */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] mt-4">
            {[
              { id: 'upcoming', label: 'Upcoming', icon: CalendarDays },
              { id: 'ongoing', label: 'Live Now', icon: Radio },
              { id: 'past', label: 'Past', icon: History },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setMode(tab.id)}
                className={`flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                  mode === tab.id
                    ? tab.id === 'ongoing'
                      ? 'bg-emerald-500/15 text-emerald-400 shadow-sm'
                      : 'bg-white/[0.08] text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <tab.icon size={14} className={mode === tab.id && tab.id === 'ongoing' ? 'animate-pulse' : ''} />
                {tab.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Filters Bar */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="sticky top-20 z-30 pb-6"
        >
          <div className="bg-[#0A0A0F]/80 backdrop-blur-xl rounded-2xl border border-white/[0.06] p-4 space-y-4">
            {/* Search row */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  id="event-search"
                  type="text"
                  placeholder="Search events..."
                  value={searchInput}
                  onChange={handleSearchChange}
                  className="w-full pl-11 pr-10 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08]
                    text-white text-sm placeholder-gray-500 outline-none
                    focus:border-violet-500/40 focus:bg-white/[0.07] focus:ring-1 focus:ring-violet-500/20 transition-all"
                />
                {searchInput && (
                  <button onClick={clearSearch} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                    <X size={14} />
                  </button>
                )}
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm whitespace-nowrap transition-all ${
                  showFilters || hasActiveFilters
                    ? 'bg-violet-500/10 border-violet-500/30 text-violet-400'
                    : 'bg-white/[0.05] border-white/[0.08] text-gray-300 hover:bg-white/[0.08]'
                }`}
              >
                <SlidersHorizontal size={14} />
                Filters
                {hasActiveFilters && (
                  <span className="w-2 h-2 rounded-full bg-violet-500" />
                )}
              </button>
            </div>

            {/* Expandable filter rows */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3 overflow-hidden"
                >
                  {/* Type pills */}
                  <div>
                    <label className="text-[11px] text-gray-500 uppercase tracking-wider font-medium mb-2 block">Type</label>
                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                      {EVENT_TYPES.map((t) => (
                        <button
                          key={t.value}
                          onClick={() => setActiveType(t.value)}
                          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                            activeType === t.value
                              ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/20'
                              : 'bg-white/[0.05] text-gray-400 border border-white/[0.06] hover:bg-white/[0.08]'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Category + Location row */}
                  <div className="flex flex-wrap gap-3">
                    <div className="flex-1 min-w-[180px]">
                      <label className="text-[11px] text-gray-500 uppercase tracking-wider font-medium mb-2 block">Category</label>
                      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                        {EVENT_CATEGORIES.map((c) => (
                          <button
                            key={c.value}
                            onClick={() => setActiveCategory(c.value)}
                            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                              activeCategory === c.value
                                ? 'bg-white/[0.12] text-white'
                                : 'bg-white/[0.05] text-gray-400 border border-white/[0.06] hover:bg-white/[0.08]'
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-500 uppercase tracking-wider font-medium mb-2 block">Location</label>
                      <div className="flex gap-2">
                        {LOCATION_TYPES.map((l) => (
                          <button
                            key={l.value}
                            onClick={() => setActiveLocation(l.value)}
                            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                              activeLocation === l.value
                                ? 'bg-white/[0.12] text-white'
                                : 'bg-white/[0.05] text-gray-400 border border-white/[0.06] hover:bg-white/[0.08]'
                            }`}
                          >
                            {l.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Clear all */}
                  {hasActiveFilters && (
                    <button
                      onClick={clearAllFilters}
                      className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
                    >
                      Clear all filters
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Event Grid */}
        {isLoading && events.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <EventCardSkeleton key={i} index={i} />
            ))}
          </div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-500/10 flex items-center justify-center">
              <X size={28} className="text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Something went wrong</h3>
            <p className="text-gray-500 text-sm">{error}</p>
          </motion.div>
        ) : events.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
              <CalendarDays size={32} className="text-gray-600" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No {mode} events found
            </h3>
            <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
              {hasActiveFilters
                ? 'Try adjusting your filters to find more events.'
                : mode === 'upcoming'
                ? 'No upcoming events right now. Check back later!'
                : 'No past events to show.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="px-6 py-2.5 rounded-xl bg-violet-500/15 text-violet-400 border border-violet-500/30 text-sm font-medium hover:bg-violet-500/25 transition-colors"
              >
                Clear all filters
              </button>
            )}
          </motion.div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {events.map((event, index) => (
                <EventCard key={event._id || index} event={event} index={index} />
              ))}
            </div>

            {/* Load More */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-10 text-center space-y-4"
            >
              <p className="text-sm text-gray-500">
                Showing <span className="text-gray-300 font-medium">{events.length}</span> of{' '}
                <span className="text-gray-300 font-medium">{pagination.total}</span> events
              </p>
              {hasMore && (
                <button
                  onClick={loadMore}
                  disabled={isLoading}
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-white/[0.05] border border-white/[0.08]
                    text-sm font-medium text-white hover:bg-white/[0.08] transition-all
                    disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Load More Events'
                  )}
                </button>
              )}
            </motion.div>
          </>
        )}
      </main>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles, X, ChevronDown, Loader2, Building2, ArrowDown } from 'lucide-react';
import { useDebouncedCallback } from 'use-debounce';
import { Navbar } from '../components/layout/Navbar';
import ClubCard from '../components/clubs/ClubCard';
import ClubCardSkeleton from '../components/clubs/ClubCardSkeleton';
import { useClubs } from '../hooks/useClubs';
import { CATEGORIES, SORT_OPTIONS, getCategoryColor } from '../utils/helpers';

export default function ClubListing() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all');
  const [activeSort, setActiveSort] = useState(searchParams.get('sort') || 'followers');
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const debouncedSearchCallback = useDebouncedCallback((value) => {
    setDebouncedSearch(value);
  }, 400);

  const { clubs, pagination, isLoading, error, loadMore, hasMore } = useClubs({
    category: activeCategory,
    search: debouncedSearch,
    sort: activeSort,
  });

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (activeCategory && activeCategory !== 'all') params.set('category', activeCategory);
    if (activeSort && activeSort !== 'followers') params.set('sort', activeSort);
    setSearchParams(params, { replace: true });
  }, [debouncedSearch, activeCategory, activeSort, setSearchParams]);

  const handleSearchChange = (e) => { setSearchInput(e.target.value); debouncedSearchCallback(e.target.value); };
  const clearSearch = () => { setSearchInput(''); setDebouncedSearch(''); };

  useEffect(() => {
    document.body.style.backgroundColor = '#0A0A0F';
    document.body.style.color = '#ffffff';
    return () => { document.body.style.backgroundColor = ''; document.body.style.color = ''; };
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white selection:bg-violet-500/30">
      {/* Grain */}
      <div className="fixed inset-0 z-50 pointer-events-none opacity-[0.02]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E")' }} />

      {/* Ambient glows */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-60 -left-60 w-[500px] h-[500px] bg-violet-600/[0.07] rounded-full blur-[150px]" />
        <div className="absolute top-1/4 -right-40 w-[400px] h-[400px] bg-cyan-500/[0.05] rounded-full blur-[150px]" />
        <div className="absolute bottom-0 left-1/4 w-[350px] h-[350px] bg-pink-500/[0.04] rounded-full blur-[150px]" />
      </div>

      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-20">
        {/* ───── Hero Header ───── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="text-center mb-10 sm:mb-14"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs sm:text-sm font-medium mb-5"
          >
            <Building2 size={14} />
            <span>{pagination.total || '—'} Clubs to Explore</span>
          </motion.div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-clash mb-4 leading-tight">
            <span className="text-white">Discover </span>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-cyan-400 to-pink-400">
              Amazing Clubs
            </span>
          </h1>
          <p className="text-gray-400 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            Find your community. Join clubs that match your interests and passions.
          </p>
        </motion.div>

        {/* ───── Filters ───── */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="sticky top-16 z-30 pb-5"
        >
          <div className="bg-[#0A0A0F]/80 backdrop-blur-2xl rounded-2xl border border-white/[0.06] p-3 sm:p-4 space-y-3">
            {/* Search + Sort */}
            <div className="flex gap-2 sm:gap-3">
              <div className="flex-1 relative">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search clubs..."
                  value={searchInput}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-9 py-2.5 sm:py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white text-sm placeholder-gray-500 outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-all"
                />
                {searchInput && (
                  <button onClick={clearSearch} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm text-gray-300 hover:bg-white/[0.07] transition-all whitespace-nowrap"
                >
                  <SlidersHorizontal size={13} />
                  <span className="hidden sm:inline">{SORT_OPTIONS.find(o => o.value === activeSort)?.label || 'Sort'}</span>
                  <ChevronDown size={13} className={`transition-transform duration-200 ${showSortDropdown ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {showSortDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.95 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 top-full mt-2 w-44 bg-[#14141f] border border-white/[0.08] rounded-xl overflow-hidden shadow-2xl shadow-black/40 z-40"
                    >
                      {SORT_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => { setActiveSort(option.value); setShowSortDropdown(false); }}
                          className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                            activeSort === option.value
                              ? 'bg-violet-500/15 text-violet-400'
                              : 'text-gray-400 hover:bg-white/[0.04] hover:text-white'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Category pills */}
            <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 scrollbar-hide -mx-1 px-1">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.value;
                const cc = getCategoryColor(cat.value);
                return (
                  <button
                    key={cat.value}
                    onClick={() => setActiveCategory(cat.value)}
                    className={`shrink-0 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/15'
                        : 'bg-white/[0.04] text-gray-400 border border-white/[0.06] hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* ───── Content ───── */}
        {isLoading && clubs.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <ClubCardSkeleton key={i} index={i} />
            ))}
          </div>
        ) : error ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-24">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <X size={24} className="text-red-400" />
            </div>
            <h3 className="text-base font-semibold text-white mb-1">Something went wrong</h3>
            <p className="text-gray-500 text-sm">{error}</p>
          </motion.div>
        ) : clubs.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-24">
            <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
              <Search size={28} className="text-gray-600" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">No clubs found</h3>
            <p className="text-gray-500 text-sm max-w-sm mx-auto mb-6">
              {debouncedSearch
                ? `No results for "${debouncedSearch}". Try different keywords.`
                : 'No clubs in this category yet.'}
            </p>
            {(debouncedSearch || activeCategory !== 'all') && (
              <button
                onClick={() => { clearSearch(); setActiveCategory('all'); }}
                className="px-5 py-2.5 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20 text-sm font-medium hover:bg-violet-500/20 transition-colors"
              >
                Clear filters
              </button>
            )}
          </motion.div>
        ) : (
          <>
            {/* Results count */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-gray-500">
                Showing <span className="text-gray-300">{clubs.length}</span> of <span className="text-gray-300">{pagination.total}</span>
              </p>
              {activeCategory !== 'all' && (
                <button onClick={() => setActiveCategory('all')} className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
                  Clear filter
                </button>
              )}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {clubs.map((club, index) => (
                <ClubCard key={club._id || index} club={club} index={index} />
              ))}
            </div>

            {/* Load More */}
            {hasMore && (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
                className="mt-10 text-center"
              >
                <button
                  onClick={loadMore}
                  disabled={isLoading}
                  className="group inline-flex items-center gap-2 px-8 py-3 rounded-full bg-white/[0.04] border border-white/[0.06] text-sm font-medium text-gray-300 hover:bg-white/[0.07] hover:text-white hover:border-white/[0.1] transition-all disabled:opacity-40"
                >
                  {isLoading ? (
                    <><Loader2 size={15} className="animate-spin" /> Loading...</>
                  ) : (
                    <>
                      Load More
                      <ArrowDown size={14} className="group-hover:translate-y-0.5 transition-transform" />
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </>
        )}
      </main>

      {/* Sort dropdown backdrop */}
      {showSortDropdown && (
        <div className="fixed inset-0 z-20" onClick={() => setShowSortDropdown(false)} />
      )}
    </div>
  );
}

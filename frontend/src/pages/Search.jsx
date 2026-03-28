import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search as SearchIcon, X, SlidersHorizontal, Sparkles, Eye,
  Calendar, Users, Building2, Loader2, ArrowRight
} from 'lucide-react';
import { useSearchClubs, useSearchEvents, useTrending } from '../hooks/useSearch';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/layout/Navbar';
import FilterPanel from '../components/search/FilterPanel';
import ClubCard from '../components/clubs/ClubCard';
import EventCard from '../components/events/EventCard';

const TABS = [
  { id: 'all', label: 'All', icon: SearchIcon },
  { id: 'clubs', label: 'Clubs', icon: Building2 },
  { id: 'events', label: 'Events', icon: Calendar },
];

export default function Search() {
  const { user, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const activeTab = searchParams.get('type') || 'all';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const [localQuery, setLocalQuery] = useState(query);
  const [filters, setFilters] = useState({
    category: searchParams.get('category')?.split(',').filter(Boolean) || [],
    eventType: searchParams.get('eventType')?.split(',').filter(Boolean) || [],
    locationType: searchParams.get('locationType') || '',
    sortBy: searchParams.get('sortBy') || '',
  });
  const [mobileFilters, setMobileFilters] = useState(false);

  const { clubs, isLoading: clubsLoading, pagination: clubsPag, search: searchClubs } = useSearchClubs();
  const { events, isLoading: eventsLoading, pagination: eventsPag, search: searchEvents } = useSearchEvents();
  const { trending, isLoading: trendingLoading } = useTrending();

  const [recEvents, setRecEvents] = useState([]);
  const [recClubs, setRecClubs] = useState([]);
  const hasInterests = user?.interests?.length > 0;

  useEffect(() => {
    if (!isAuthenticated || !hasInterests) return;
    import('../api/axios').then(({ default: api }) => {
      api.get('/ai/events').then(res => {
        if (res.data?.success) setRecEvents(res.data.data?.events || res.data.data?.recommendations || []);
      }).catch(() => {});
      api.get('/ai/clubs').then(res => {
        if (res.data?.success) setRecClubs(res.data.data?.clubs || res.data.data?.recommendations || []);
      }).catch(() => {});
    });
  }, [isAuthenticated, hasInterests]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = new URLSearchParams();
      if (localQuery) params.set('q', localQuery);
      if (activeTab !== 'all') params.set('type', activeTab);
      if (filters.category.length) params.set('category', filters.category.join(','));
      if (filters.eventType.length) params.set('eventType', filters.eventType.join(','));
      if (filters.locationType) params.set('locationType', filters.locationType);
      if (filters.sortBy) params.set('sortBy', filters.sortBy);
      setSearchParams(params, { replace: true });
    }, 400);
    return () => clearTimeout(timeout);
  }, [localQuery, activeTab, filters]);

  useEffect(() => {
    const apiParams = { search: query, page, status: 'active' };
    if (filters.category.length) apiParams.category = filters.category.join(',');
    if (filters.sortBy) apiParams.sort = filters.sortBy;
    if (activeTab === 'all' || activeTab === 'clubs') searchClubs(apiParams);
    if (activeTab === 'all' || activeTab === 'events') {
      const evtParams = { ...apiParams };
      if (filters.eventType.length) evtParams.type = filters.eventType.join(',');
      if (filters.locationType) evtParams.locationType = filters.locationType;
      searchEvents(evtParams);
    }
  }, [query, activeTab, page, filters]);

  const setTab = (tab) => {
    const params = new URLSearchParams(searchParams);
    params.set('type', tab);
    params.delete('page');
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({ category: [], eventType: [], locationType: '', sortBy: '' });
    setLocalQuery('');
  };

  const activeFilters = useMemo(() => {
    const pills = [];
    filters.category.forEach(c => pills.push({ key: 'category', value: c, label: c }));
    filters.eventType.forEach(t => pills.push({ key: 'eventType', value: t, label: t }));
    if (filters.locationType) pills.push({ key: 'locationType', value: filters.locationType, label: filters.locationType });
    return pills;
  }, [filters]);

  const removePill = (key, value) => {
    if (key === 'locationType') setFilters(p => ({ ...p, locationType: '' }));
    else setFilters(p => ({ ...p, [key]: p[key].filter(v => v !== value) }));
  };

  const isSearching = !!query;
  const isLoading = clubsLoading || eventsLoading;
  const totalClubs = clubsPag?.total || clubs.length;
  const totalEvents = eventsPag?.total || events.length;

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
        <div className="absolute -top-60 left-1/4 w-[500px] h-[500px] bg-violet-600/[0.06] rounded-full blur-[150px]" />
        <div className="absolute bottom-0 -right-40 w-[400px] h-[400px] bg-cyan-500/[0.04] rounded-full blur-[150px]" />
      </div>

      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-20">
        {/* ───── Hero Search ───── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-clash text-white mb-6">
            {isSearching ? (
              <>Results for "<span className="text-violet-400">{query}</span>"</>
            ) : (
              <>Discover <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-cyan-400">Everything</span></>
            )}
          </h1>

          {/* Search input */}
          <div className="max-w-2xl mx-auto">
            <div className="relative group">
              <SearchIcon size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-violet-400 transition-colors" />
              <input
                type="text"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                placeholder="Search clubs, events, categories..."
                className="w-full pl-13 pr-12 py-4 rounded-2xl bg-white/[0.04] border border-white/[0.06] text-base text-white placeholder-gray-500 outline-none focus:border-violet-500/30 focus:bg-white/[0.06] focus:shadow-[0_0_30px_rgba(124,58,237,0.1)] transition-all"
              />
              {localQuery && (
                <button onClick={() => setLocalQuery('')} className="absolute right-5 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-white transition-colors">
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Result count + filter pills */}
            <div className="mt-3 flex flex-wrap items-center gap-2 justify-center">
              {isSearching && (
                <span className="text-xs text-gray-500">
                  {isLoading ? 'Searching...' : `${totalClubs + totalEvents} results`}
                </span>
              )}
              {activeFilters.map((pill) => (
                <span key={`${pill.key}-${pill.value}`} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-400 text-[11px] border border-violet-500/20">
                  {pill.label}
                  <button onClick={() => removePill(pill.key, pill.value)}><X size={9} /></button>
                </span>
              ))}
              {activeFilters.length > 0 && (
                <button onClick={clearFilters} className="text-[11px] text-gray-500 hover:text-white transition-colors">Clear all</button>
              )}
            </div>
          </div>
        </motion.div>

        {/* ───── Tabs + Filter toggle ───── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-between mb-6"
        >
          <div className="flex gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const count = tab.id === 'clubs' ? totalClubs : tab.id === 'events' ? totalEvents : totalClubs + totalEvents;
              return (
                <button
                  key={tab.id}
                  onClick={() => setTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                    activeTab === tab.id ? 'bg-white/[0.08] text-white' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                  {isSearching && count > 0 && <span className="text-[10px] text-gray-500">({count})</span>}
                </button>
              );
            })}
          </div>
          <button onClick={() => setMobileFilters(true)} className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-xs text-gray-400 hover:text-white transition-colors">
            <SlidersHorizontal size={13} /> Filters
          </button>
        </motion.div>

        {/* ───── Content ───── */}
        <div className="flex gap-6">
          <FilterPanel
            resultType={activeTab}
            filters={filters}
            onChange={setFilters}
            onClear={clearFilters}
            mobileOpen={mobileFilters}
            onMobileClose={() => setMobileFilters(false)}
          />

          <div className="flex-1 min-w-0">
            {/* ─── Discovery (no search) ─── */}
            {!isSearching && (
              <>
                {/* AI Recommendations */}
                {isAuthenticated && hasInterests && recEvents.length > 0 && (
                  <Section icon={Sparkles} iconColor="text-violet-400" title="Recommended for You">
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                      {recEvents.slice(0, 6).map((event, i) => (
                        <motion.div key={event._id || i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                          <EventCard event={event} index={i} />
                        </motion.div>
                      ))}
                    </div>
                  </Section>
                )}

                {isAuthenticated && hasInterests && recClubs.length > 0 && (
                  <Section icon={Sparkles} iconColor="text-cyan-400" title="Clubs You'd Love">
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                      {recClubs.slice(0, 6).map((club, i) => (
                        <motion.div key={club._id || i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                          <ClubCard club={club} index={i} />
                        </motion.div>
                      ))}
                    </div>
                  </Section>
                )}

                {/* Interest nudge */}
                {isAuthenticated && !hasInterests && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8 p-5 rounded-2xl bg-gradient-to-r from-violet-500/[0.06] to-cyan-500/[0.06] border border-white/[0.06]">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-white mb-1">Get personalized recommendations</p>
                        <p className="text-xs text-gray-400">Set your interests in Settings to see events and clubs tailored to you.</p>
                      </div>
                      <Link to="/dashboard" className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-500/15 text-violet-400 text-xs font-medium border border-violet-500/20 hover:bg-violet-500/25 transition-colors">
                        Set Interests <ArrowRight size={12} />
                      </Link>
                    </div>
                  </motion.div>
                )}

                {/* Trending */}
                {trending.length > 0 && (
                  <Section icon={Eye} iconColor="text-orange-400" title="Trending Right Now">
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                      {trending.slice(0, 6).map((event, i) => (
                        <motion.div key={event._id || i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                          <EventCard event={event} index={i} />
                        </motion.div>
                      ))}
                    </div>
                  </Section>
                )}

                {/* Empty discovery */}
                {!trendingLoading && trending.length === 0 && recEvents.length === 0 && (
                  <div className="text-center py-20 rounded-2xl border border-dashed border-white/[0.06]">
                    <SearchIcon size={28} className="mx-auto text-gray-600 mb-3" />
                    <p className="text-sm text-gray-400">Start typing to discover clubs and events</p>
                  </div>
                )}
              </>
            )}

            {/* ─── Search Results ─── */}
            {/* Clubs */}
            {(activeTab === 'all' || activeTab === 'clubs') && (isSearching || activeTab === 'clubs') && (
              <div className="mb-10">
                {activeTab === 'all' && <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2"><Building2 size={15} className="text-violet-400" /> Clubs ({totalClubs})</h3>}
                {clubsLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {[0,1,2].map(i => <div key={i} className="h-52 rounded-2xl bg-white/[0.03] animate-pulse" />)}
                  </div>
                ) : clubs.length === 0 ? (
                  <EmptyState icon={Building2} label="No clubs found" />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {clubs.map((club, i) => <ClubCard key={club._id || i} club={club} index={i} />)}
                  </div>
                )}
              </div>
            )}

            {/* Events */}
            {(activeTab === 'all' || activeTab === 'events') && (isSearching || activeTab === 'events') && (
              <div className="mb-10">
                {activeTab === 'all' && <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2"><Calendar size={15} className="text-cyan-400" /> Events ({totalEvents})</h3>}
                {eventsLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {[0,1,2].map(i => <div key={i} className="h-72 rounded-2xl bg-white/[0.03] animate-pulse" />)}
                  </div>
                ) : events.length === 0 ? (
                  <EmptyState icon={Calendar} label="No events found" />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {events.map((event, i) => <EventCard key={event._id || i} event={event} index={i} />)}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────

const Section = ({ icon: Icon, iconColor, title, children }) => (
  <div className="mb-10">
    <div className="flex items-center gap-2 mb-5">
      <div className={`w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center`}>
        <Icon size={15} className={iconColor} />
      </div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
    </div>
    {children}
  </div>
);

const EmptyState = ({ icon: Icon, label }) => (
  <div className="text-center py-16 rounded-2xl bg-white/[0.02] border border-dashed border-white/[0.06]">
    <Icon size={24} className="mx-auto text-gray-600 mb-2" />
    <p className="text-sm text-gray-400">{label}</p>
  </div>
);

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, SlidersHorizontal } from 'lucide-react';

const CATEGORIES = ['technical', 'cultural', 'sports', 'literary', 'social', 'entrepreneurship', 'other'];
const EVENT_TYPES = ['workshop', 'competition', 'seminar', 'hackathon', 'talk', 'cultural', 'sports', 'other'];
const LOCATION_TYPES = ['physical', 'online', 'hybrid'];

const CLUB_SORTS = [
  { value: 'followers', label: 'Most Followers' },
  { value: 'events', label: 'Most Events' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
];

const EVENT_SORTS = [
  { value: 'soonest', label: 'Soonest' },
  { value: 'latest', label: 'Latest' },
  { value: 'registrations', label: 'Most Registered' },
];

const FilterPanel = ({ resultType, filters, onChange, onClear, mobileOpen, onMobileClose }) => {
  const handleToggle = (key, value) => {
    const current = filters[key] || [];
    const updated = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
    onChange({ ...filters, [key]: updated });
  };

  const handleValue = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  const content = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <SlidersHorizontal size={14} /> Filters
        </h3>
        <button onClick={onMobileClose} className="lg:hidden p-1 text-gray-400 hover:text-white"><X size={16} /></button>
      </div>

      {/* Category (both) */}
      <FilterGroup title="Category">
        {CATEGORIES.map(c => (
          <Checkbox key={c} label={c} checked={(filters.category || []).includes(c)} onChange={() => handleToggle('category', c)} />
        ))}
      </FilterGroup>

      {/* Event-specific */}
      {(resultType === 'events' || resultType === 'all') && (
        <>
          <FilterGroup title="Event Type">
            {EVENT_TYPES.map(t => (
              <Checkbox key={t} label={t} checked={(filters.eventType || []).includes(t)} onChange={() => handleToggle('eventType', t)} />
            ))}
          </FilterGroup>

          <FilterGroup title="Location">
            <div className="flex flex-wrap gap-2">
              {LOCATION_TYPES.map(lt => (
                <button
                  key={lt}
                  onClick={() => handleValue('locationType', filters.locationType === lt ? '' : lt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all border ${
                    filters.locationType === lt
                      ? 'bg-violet-500/15 text-violet-400 border-violet-500/20'
                      : 'bg-white/[0.04] text-gray-400 border-white/[0.06] hover:bg-white/[0.07]'
                  }`}
                >{lt}</button>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup title="Sort By">
            <select
              value={filters.sortBy || 'soonest'}
              onChange={(e) => handleValue('sortBy', e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-sm text-white outline-none appearance-none cursor-pointer focus:border-violet-500/40"
            >
              {EVENT_SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </FilterGroup>
        </>
      )}

      {/* Club-specific */}
      {resultType === 'clubs' && (
        <FilterGroup title="Sort By">
          <select
            value={filters.sortBy || 'followers'}
            onChange={(e) => handleValue('sortBy', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-sm text-white outline-none appearance-none cursor-pointer focus:border-violet-500/40"
          >
            {CLUB_SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </FilterGroup>
      )}

      {/* Clear */}
      <button onClick={onClear} className="w-full py-2.5 rounded-xl text-sm font-medium text-gray-400 bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08] transition-all">
        Clear All Filters
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-24 h-fit">
        <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
          {content}
        </div>
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={onMobileClose} />
            <motion.div
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#12121a] border-t border-white/[0.08] rounded-t-2xl p-5 max-h-[70vh] overflow-y-auto"
            >
              {content}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

const FilterGroup = ({ title, children }) => (
  <div>
    <h4 className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-2">{title}</h4>
    {children}
  </div>
);

const Checkbox = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-2.5 py-1 cursor-pointer group">
    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
      checked ? 'bg-violet-500 border-violet-500' : 'border-white/[0.15] group-hover:border-white/[0.3]'
    }`}>
      {checked && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M5 13l4 4L19 7" /></svg>}
    </div>
    <span className={`text-sm capitalize ${checked ? 'text-white' : 'text-gray-400'}`}>{label}</span>
  </label>
);

export default FilterPanel;

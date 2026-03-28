import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardList, ChevronRight, ChevronLeft, Users, User, Search,
  CheckCircle2, XCircle, Clock, Eye, Download, Loader2, CalendarDays,
  Mail, Phone
} from 'lucide-react';
import { useAdminEvents, useEventRegistrations } from '../../hooks/useClubAdmin';
import { formatDate, formatRelativeDate, getEventStatusStyle } from '../../utils/helpers';

// ============================
// EVENT SELECTOR (left panel)
// ============================

function EventSelector({ events, selectedId, onSelect, isLoading }) {
  const [search, setSearch] = useState('');

  const filtered = events.filter(e =>
    e.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-xs outline-none focus:border-violet-500/40 placeholder-gray-500 transition-all"
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2].map(i => <div key={i} className="h-16 rounded-xl bg-white/[0.04] animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-xs text-gray-500 text-center py-6">No events found</p>
      ) : (
        <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1 scrollbar-hide">
          {filtered.map(event => {
            const isActive = selectedId === event._id;
            const st = getEventStatusStyle(event.status);
            return (
              <button
                key={event._id}
                onClick={() => onSelect(event._id)}
                className={`w-full text-left p-3 rounded-xl transition-all border ${
                  isActive
                    ? 'bg-violet-500/10 border-violet-500/20'
                    : 'bg-white/[0.02] border-white/[0.04] hover:bg-white/[0.04]'
                }`}
              >
                <p className={`text-sm font-medium truncate ${isActive ? 'text-violet-400' : 'text-white'}`}>
                  {event.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${st.bg} ${st.text}`}>{st.label}</span>
                  <span className="text-[10px] text-gray-500">{formatDate(event.startDate)}</span>
                </div>
                <div className="flex items-center gap-3 mt-1.5 text-[10px] text-gray-500">
                  <span className="flex items-center gap-1"><Users size={10} />{event.currentRegistrations || 0}</span>
                  <span className="flex items-center gap-1"><Eye size={10} />{event.views || 0}</span>
                  {event.registrationType === 'team' && (
                    <span className="text-cyan-400">Team</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================
// REGISTRATION TABLE (right panel)
// ============================

function RegistrationTable({ eventId, event }) {
  const { registrations, isLoading, refetch } = useEventRegistrations(eventId);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [expandedReg, setExpandedReg] = useState(null);

  const activeRegistrations = registrations.filter(r => r.status !== 'cancelled');

  const filtered = registrations.filter(r => {
    const matchSearch = !search ||
      r.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
      r.teamName?.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === 'all' ? true :
      statusFilter === 'active' ? r.status !== 'cancelled' :
      r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: activeRegistrations.length,
    registered: registrations.filter(r => r.status === 'registered').length,
    waitlisted: registrations.filter(r => r.status === 'waitlisted').length,
    cancelled: registrations.filter(r => r.status === 'cancelled').length,
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'registered': return 'bg-emerald-500/15 text-emerald-400';
      case 'waitlisted': return 'bg-yellow-500/15 text-yellow-400';
      case 'cancelled': return 'bg-red-500/15 text-red-400';
      default: return 'bg-gray-500/15 text-gray-400';
    }
  };

  if (!eventId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ClipboardList size={32} className="text-gray-600 mb-3" />
        <p className="text-sm text-gray-400">Select an event to view registrations</p>
      </div>
    );
  }

  const handleDownload = async () => {
    try {
      const { default: api } = await import('../../api/axios');
      const res = await api.get(`/registrations/export/${eventId}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `registrations_${eventId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch { /* ignore */ }
  };

  return (
    <div className="space-y-5">
      {/* Download bar */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">{stats.total} active registrations</p>
        <button
          onClick={handleDownload}
          disabled={stats.total === 0}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-medium hover:bg-violet-500/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Download size={13} />
          Download CSV
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Active', value: stats.total, color: 'text-white', bg: 'bg-white/[0.04]' },
          { label: 'Registered', value: stats.registered, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Waitlisted', value: stats.waitlisted, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
          { label: 'Cancelled', value: stats.cancelled, color: 'text-red-400', bg: 'bg-red-500/10' },
        ].map(s => (
          <div key={s.label} className={`p-3 rounded-xl ${s.bg} border border-white/[0.06] text-center`}>
            <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search by name, email, or team..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-xs outline-none focus:border-violet-500/40 placeholder-gray-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white/[0.05] border border-white/[0.08] text-xs text-white outline-none appearance-none cursor-pointer"
        >
          <option value="active">Active Only</option>
          <option value="registered">Registered</option>
          <option value="waitlisted">Waitlisted</option>
          <option value="cancelled">Cancelled</option>
          <option value="all">All Status</option>
        </select>
      </div>

      {/* Registrations List */}
      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 size={24} className="text-violet-400 animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <ClipboardList size={28} className="mx-auto text-gray-600 mb-2" />
          <p className="text-sm text-gray-400">No registrations found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((reg, i) => {
            const isExpanded = expandedReg === reg._id;
            const isTeam = !!reg.teamName;
            return (
              <motion.div
                key={reg._id}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                className="rounded-xl bg-white/[0.03] border border-white/[0.06] overflow-hidden"
              >
                {/* Row */}
                <div
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/[0.02] transition-colors"
                  onClick={() => setExpandedReg(isExpanded ? null : reg._id)}
                >
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full bg-white/[0.06] ring-1 ring-white/[0.08] flex items-center justify-center shrink-0 overflow-hidden">
                    {reg.user?.avatarUrl ? (
                      <img src={reg.user.avatarUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-bold text-gray-400">{reg.user?.name?.charAt(0)?.toUpperCase()}</span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-white truncate">{reg.user?.name || 'Unknown'}</p>
                      {isTeam && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 shrink-0">
                          {reg.teamName}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 truncate">{reg.user?.email} &middot; {formatRelativeDate(reg.createdAt)}</p>
                  </div>

                  {/* Status */}
                  <span className={`text-[10px] px-2 py-1 rounded-full font-medium shrink-0 ${getStatusStyle(reg.status)}`}>
                    {reg.status}
                  </span>

                  <ChevronRight size={14} className={`text-gray-600 transition-transform shrink-0 ${isExpanded ? 'rotate-90' : ''}`} />
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 pt-1 border-t border-white/[0.04] space-y-3">
                        {/* User Details */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                          {reg.user?.department && (
                            <div>
                              <span className="text-gray-500">Department</span>
                              <p className="text-gray-300">{reg.user.department}</p>
                            </div>
                          )}
                          {reg.user?.yearOfStudy && (
                            <div>
                              <span className="text-gray-500">Year</span>
                              <p className="text-gray-300">{reg.user.yearOfStudy}</p>
                            </div>
                          )}
                          <div>
                            <span className="text-gray-500">Registered</span>
                            <p className="text-gray-300">{formatDate(reg.createdAt)}</p>
                          </div>
                        </div>

                        {/* Custom Form Responses */}
                        {reg.formResponses && Object.keys(reg.formResponses).length > 0 && (
                          <div>
                            <p className="text-xs font-medium text-gray-400 mb-2">Form Responses</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {Object.entries(reg.formResponses).map(([key, value]) => (
                                <div key={key} className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                                  <span className="text-[10px] text-gray-500">{key}</span>
                                  <p className="text-xs text-gray-300 mt-0.5">
                                    {Array.isArray(value) ? value.join(', ') : String(value)}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Team Members */}
                        {reg.teamMembers && reg.teamMembers.length > 0 && (
                          <div>
                            <p className="text-xs font-medium text-gray-400 mb-2">Team Members ({reg.teamMembers.length})</p>
                            <div className="space-y-1.5">
                              {reg.teamMembers.map((m, mi) => (
                                <div key={mi} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                                  <div className="w-7 h-7 rounded-full bg-cyan-500/10 flex items-center justify-center shrink-0">
                                    <span className="text-[10px] font-bold text-cyan-400">{mi + 1}</span>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs text-white font-medium">{m.name}</p>
                                    <div className="flex items-center gap-3 text-[10px] text-gray-500 mt-0.5">
                                      {m.email && <span className="flex items-center gap-1"><Mail size={9} />{m.email}</span>}
                                      {m.phone && <span className="flex items-center gap-1"><Phone size={9} />{m.phone}</span>}
                                      {m.role && <span className="text-violet-400">{m.role}</span>}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================
// MAIN COMPONENT
// ============================

export default function RegistrationsManager({ club }) {
  const { events, isLoading } = useAdminEvents(club?._id);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const selectedEvent = events.find(e => e._id === selectedEventId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-white">Registrations</h2>
        <p className="text-xs text-gray-500 mt-1">View registrations event-wise. Select an event to see its registrants.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Event List (sidebar) */}
        <div className="w-full lg:w-72 shrink-0">
          <EventSelector
            events={events}
            selectedId={selectedEventId}
            onSelect={setSelectedEventId}
            isLoading={isLoading}
          />
        </div>

        {/* Registrations (main) */}
        <div className="flex-1 min-w-0">
          {selectedEvent && (
            <div className="mb-4 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] flex items-center gap-3">
              <CalendarDays size={16} className="text-violet-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{selectedEvent.title}</p>
                <p className="text-[11px] text-gray-500">{formatDate(selectedEvent.startDate)} &middot; {selectedEvent.currentRegistrations || 0} registrations</p>
              </div>
            </div>
          )}
          <RegistrationTable eventId={selectedEventId} event={selectedEvent} />
        </div>
      </div>
    </div>
  );
}

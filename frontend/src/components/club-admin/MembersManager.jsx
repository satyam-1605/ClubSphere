import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Trash2, CheckCircle, XCircle, Download, ChevronDown, ChevronUp,
  Search, Loader2, Clock, UserCheck
} from 'lucide-react';
import { useAdminMembers, useAdminEvents, useEventRegistrations } from '../../hooks/useClubAdmin';
import { getRoleBadge, formatDate } from '../../utils/helpers';

const ROLES = ['member', 'volunteer', 'core_member'];

const MembersManager = ({ club, isPresident }) => {
  const { members, isLoading, updateRole, removeMember, approveMembership } = useAdminMembers(club?._id);
  const { events } = useAdminEvents(club?._id);
  const [removeConfirmId, setRemoveConfirmId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedEventId, setExpandedEventId] = useState(null);

  const pendingMembers = members.filter(m => m.membershipStatus === 'pending');
  const approvedMembers = members.filter(m => m.membershipStatus !== 'pending' && m.membershipStatus !== 'rejected');
  const [approving, setApproving] = useState(null);

  const filtered = approvedMembers.filter(m =>
    !searchTerm || m.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || m.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRemove = async (memberId) => {
    await removeMember(memberId);
    setRemoveConfirmId(null);
  };

  const handleApproval = async (memberId, action) => {
    setApproving(memberId);
    await approveMembership(memberId, action);
    setApproving(null);
  };

  return (
    <div className="space-y-8">
      {/* Pending Requests */}
      {pendingMembers.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
            <Clock size={18} className="text-amber-400" />
            Pending Requests
            <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-xs font-bold">{pendingMembers.length}</span>
          </h3>
          <div className="space-y-2">
            {pendingMembers.map((m, i) => (
              <motion.div
                key={m._id || i}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/[0.04] border border-amber-500/10 hover:bg-amber-500/[0.06] transition-all"
              >
                <div className="w-10 h-10 rounded-full overflow-hidden bg-white/[0.06] border border-white/[0.08] flex items-center justify-center shrink-0">
                  {m.user?.avatarUrl ? (
                    <img src={m.user.avatarUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold text-gray-400">{m.user?.name?.charAt(0)?.toUpperCase()}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{m.user?.name || 'Unknown'}</p>
                  <p className="text-[11px] text-gray-500 truncate">{m.user?.email} &middot; {m.user?.department || ''}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleApproval(m._id, 'approve')}
                    disabled={approving === m._id}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-xs font-medium hover:bg-emerald-500/25 transition-all disabled:opacity-50"
                  >
                    {approving === m._id ? <Loader2 size={12} className="animate-spin" /> : <UserCheck size={12} />}
                    Approve
                  </button>
                  <button
                    onClick={() => handleApproval(m._id, 'reject')}
                    disabled={approving === m._id}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-all disabled:opacity-50"
                  >
                    <XCircle size={12} />
                    Reject
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Active Members section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <Users size={18} className="text-violet-400" /> Members ({approvedMembers.length})
          </h3>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search members..."
              className="pl-9 pr-4 py-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-sm text-white placeholder-gray-500 outline-none focus:border-violet-500/40 w-48 transition-all"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">{[0,1,2].map(i => <div key={i} className="h-16 rounded-xl bg-white/[0.04] animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <Users size={24} className="mx-auto text-gray-600 mb-2" />
            <p className="text-sm text-gray-500">{searchTerm ? 'No members found' : 'No members yet'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                  <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium">Member</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium hidden md:table-cell">Department</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium">Role</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium hidden sm:table-cell">Joined</th>
                  {isPresident && <th className="text-right px-4 py-3 text-xs text-gray-500 font-medium">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => {
                  const rb = getRoleBadge(m.role);
                  const memberId = m._id || m.user?._id;
                  return (
                    <tr key={memberId} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full overflow-hidden bg-white/[0.06] shrink-0">
                            {m.user?.avatarUrl ? <img src={m.user.avatarUrl} alt="" className="w-full h-full object-cover" /> : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-xs">{m.user?.name?.charAt(0)?.toUpperCase() || '?'}</div>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white">{m.user?.name}</p>
                            <p className="text-[11px] text-gray-500">{m.user?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400 hidden md:table-cell">{m.user?.department || '—'}</td>
                      <td className="px-4 py-3">
                        {isPresident && m.role !== 'president' ? (
                          <select
                            value={m.role}
                            onChange={(e) => updateRole(memberId, e.target.value)}
                            className="px-2 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white outline-none appearance-none cursor-pointer"
                          >
                            {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
                          </select>
                        ) : (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${rb.bg} ${rb.text} ${rb.border}`}>{rb.label}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 hidden sm:table-cell">{formatDate(m.joinedAt)}</td>
                      {isPresident && (
                        <td className="px-4 py-3 text-right">
                          {m.role !== 'president' && (
                            removeConfirmId === memberId ? (
                              <div className="flex justify-end gap-1">
                                <button onClick={() => handleRemove(memberId)} className="px-2 py-1 rounded text-[10px] font-semibold bg-red-500/15 text-red-400">Remove</button>
                                <button onClick={() => setRemoveConfirmId(null)} className="px-2 py-1 rounded text-[10px] text-gray-400">Cancel</button>
                              </div>
                            ) : (
                              <button onClick={() => setRemoveConfirmId(memberId)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"><Trash2 size={14} /></button>
                            )
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Event Registrations */}
      <div>
        <h3 className="text-base font-semibold text-white mb-4">Event Registrations</h3>
        {events.length === 0 ? (
          <p className="text-sm text-gray-500">No events with registrations</p>
        ) : (
          <div className="space-y-2">
            {events.filter(e => (e.currentRegistrations || 0) > 0).map(event => (
              <div key={event._id} className="rounded-xl border border-white/[0.06] overflow-hidden">
                <button
                  onClick={() => setExpandedEventId(expandedEventId === event._id ? null : event._id)}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/[0.02] transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-white">{event.title}</span>
                    <span className="text-[11px] text-gray-500">{event.currentRegistrations || 0} registrations</span>
                  </div>
                  {expandedEventId === event._id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </button>
                <AnimatePresence>
                  {expandedEventId === event._id && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <RegistrationsTable eventId={event._id} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const RegistrationsTable = ({ eventId }) => {
  const { registrations, isLoading, checkIn } = useEventRegistrations(eventId);

  if (isLoading) return <div className="p-4"><Loader2 size={16} className="animate-spin text-gray-400" /></div>;
  if (registrations.length === 0) return <div className="p-4 text-sm text-gray-500">No registrations</div>;

  const exportCSV = () => {
    const headers = ['Name', 'Email', 'Status', 'Registered At'];
    const rows = registrations.map(r => [r.user?.name, r.user?.email, r.status, r.createdAt]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `registrations-${eventId}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="border-t border-white/[0.06]">
      <div className="flex justify-end p-2">
        <button onClick={exportCSV} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-medium text-gray-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] transition-all">
          <Download size={12} /> Export CSV
        </button>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/[0.06] bg-white/[0.01]">
            <th className="text-left px-4 py-2 text-[11px] text-gray-500">Name</th>
            <th className="text-left px-4 py-2 text-[11px] text-gray-500 hidden sm:table-cell">Email</th>
            <th className="text-left px-4 py-2 text-[11px] text-gray-500">Status</th>
            <th className="text-right px-4 py-2 text-[11px] text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody>
          {registrations.map((r) => (
            <tr key={r._id} className="border-b border-white/[0.03]">
              <td className="px-4 py-2 text-xs text-white">{r.user?.name}</td>
              <td className="px-4 py-2 text-xs text-gray-400 hidden sm:table-cell">{r.user?.email}</td>
              <td className="px-4 py-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  r.status === 'registered' ? 'bg-emerald-500/15 text-emerald-400' :
                  r.status === 'attended' ? 'bg-blue-500/15 text-blue-400' :
                  r.status === 'waitlisted' ? 'bg-yellow-500/15 text-yellow-400' : 'bg-gray-500/15 text-gray-400'
                }`}>{r.status}</span>
              </td>
              <td className="px-4 py-2 text-right">
                {r.status === 'registered' && (
                  <button onClick={() => checkIn(r._id)} className="px-2 py-1 rounded text-[10px] font-medium text-cyan-400 bg-cyan-500/10 border border-cyan-500/15 hover:bg-cyan-500/20 transition-all">
                    <CheckCircle size={10} className="inline mr-1" />Check In
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MembersManager;

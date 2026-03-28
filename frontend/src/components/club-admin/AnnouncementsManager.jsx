import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Pin, X, Megaphone, Loader2 } from 'lucide-react';
import { useAdminAnnouncements } from '../../hooks/useClubAdmin';
import { formatRelativeDate, truncateText } from '../../utils/helpers';

const AnnouncementsManager = ({ club }) => {
  const { announcements, isLoading, createAnnouncement, deleteAnnouncement } = useAdminAnnouncements(club?._id);
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', type: 'general', isPinned: false, expiresAt: '' });
  const [creating, setCreating] = useState(false);

  const sorted = [...announcements].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const handleCreate = async () => {
    setCreating(true);
    const data = { ...form };
    if (!data.expiresAt) delete data.expiresAt;
    else data.expiresAt = new Date(data.expiresAt).toISOString();
    await createAnnouncement(data);
    setForm({ title: '', content: '', type: 'general', isPinned: false, expiresAt: '' });
    setShowModal(false);
    setCreating(false);
  };

  const handleDelete = async (id) => {
    await deleteAnnouncement(id);
    setDeleteConfirmId(null);
  };

  const typeStyles = {
    general: { bg: 'bg-gray-500/15', text: 'text-gray-400' },
    important: { bg: 'bg-amber-500/15', text: 'text-amber-400' },
    urgent: { bg: 'bg-red-500/15', text: 'text-red-400' },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{announcements.length} announcements</p>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white hover:opacity-90">
          <Plus size={16} /> Add Announcement
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[0,1,2].map(i => <div key={i} className="h-20 rounded-xl bg-white/[0.04] animate-pulse" />)}</div>
      ) : sorted.length === 0 ? (
        <div className="text-center py-16 rounded-xl bg-white/[0.02] border border-white/[0.04]">
          <Megaphone size={32} className="mx-auto text-gray-600 mb-3" />
          <p className="text-sm text-gray-400">No announcements yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((ann, i) => {
            const ts = typeStyles[ann.type] || typeStyles.general;
            return (
              <motion.div key={ann._id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className={`p-4 rounded-xl border ${ann.isPinned ? 'bg-violet-500/[0.03] border-violet-500/15' : 'bg-white/[0.03] border-white/[0.06]'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      {ann.isPinned && <Pin size={12} className="text-violet-400" />}
                      <h4 className="text-sm font-semibold text-white">{ann.title}</h4>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${ts.bg} ${ts.text}`}>{ann.type}</span>
                    </div>
                    <p className="text-xs text-gray-400 mb-2">{truncateText(ann.content, 200)}</p>
                    <span className="text-[11px] text-gray-600">{formatRelativeDate(ann.createdAt)}</span>
                  </div>
                  {deleteConfirmId === ann._id ? (
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => handleDelete(ann._id)} className="px-2 py-1 rounded text-[10px] font-semibold bg-red-500/15 text-red-400">Delete</button>
                      <button onClick={() => setDeleteConfirmId(null)} className="px-2 py-1 rounded text-[10px] text-gray-400">Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => setDeleteConfirmId(ann._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all shrink-0">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-4">
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} className="w-full max-w-lg bg-[#12121a] border border-white/[0.08] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-white">New Announcement</h2>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06]"><X size={18} /></button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 font-medium mb-1.5">Title *</label>
                  <input
                    type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm text-white outline-none focus:border-violet-500/40 transition-all"
                    placeholder="Announcement title"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 font-medium mb-1.5">Content *</label>
                  <textarea
                    value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm text-white outline-none resize-none focus:border-violet-500/40 transition-all"
                    placeholder="Announcement content..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 font-medium mb-1.5">Type</label>
                    <div className="flex gap-2">
                      {['general', 'important', 'urgent'].map(t => {
                        const s = typeStyles[t];
                        return (
                          <button key={t} onClick={() => setForm({ ...form, type: t })} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all border ${form.type === t ? `${s.bg} ${s.text} border-current` : 'bg-white/[0.04] text-gray-400 border-white/[0.06]'}`}>{t}</button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 font-medium mb-1.5">Expiry (optional)</label>
                    <input type="datetime-local" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm text-white outline-none focus:border-violet-500/40 transition-all" />
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-sm text-white flex items-center gap-2"><Pin size={14} /> Pin Announcement</span>
                  <button onClick={() => setForm({ ...form, isPinned: !form.isPinned })} className={`w-11 h-6 rounded-full transition-all relative ${form.isPinned ? 'bg-violet-500' : 'bg-white/[0.08]'}`}>
                    <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all ${form.isPinned ? 'left-5' : 'left-0.5'}`} />
                  </button>
                </div>

                {/* Preview */}
                {form.title && (
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                    <p className="text-[10px] text-gray-600 mb-2 uppercase tracking-wider">Preview</p>
                    <div className="flex items-center gap-2 mb-1">
                      {form.isPinned && <Pin size={10} className="text-violet-400" />}
                      <span className="text-sm font-semibold text-white">{form.title}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${typeStyles[form.type].bg} ${typeStyles[form.type].text}`}>{form.type}</span>
                    </div>
                    <p className="text-xs text-gray-400">{truncateText(form.content, 100)}</p>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-white/[0.06]">
                <button onClick={() => setShowModal(false)} className="px-5 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white">Cancel</button>
                <button onClick={handleCreate} disabled={creating || !form.title || !form.content} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40">
                  {creating ? <Loader2 size={14} className="animate-spin" /> : null} Publish
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AnnouncementsManager;

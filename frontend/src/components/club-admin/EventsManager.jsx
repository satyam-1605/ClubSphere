import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Plus, Edit3, Eye, Trash2, Send, X, Sparkles, Upload,
  Loader2, CalendarDays, Image
} from 'lucide-react';
import { useAdminEvents, useCreateEvent, useUpdateEvent, useGenerateDescription } from '../../hooks/useClubAdmin';
import { getEventStatusStyle, formatDate, getEventTypeColor } from '../../utils/helpers';
import RegistrationFormBuilder from './RegistrationFormBuilder';

const EVENT_TYPES = ['workshop', 'competition', 'seminar', 'conference', 'hackathon', 'talk', 'social', 'meeting', 'cultural', 'sports', 'other'];
const CATEGORIES = ['technical', 'cultural', 'sports', 'literary', 'social', 'entrepreneurship', 'other'];
const VISIBILITIES = ['public', 'club_members', 'invite_only'];

const EMPTY_FORM = {
  title: '', description: '', type: 'workshop', category: 'technical',
  startDate: '', endDate: '', locationType: 'physical', location: '', meetingLink: '',
  registrationRequired: true, registrationDeadline: '', capacity: '', tags: [],
  visibility: 'public', contactName: '', contactEmail: '', contactPhone: '',
};

const EventsManager = ({ club }) => {
  const { events, isLoading, refetch } = useAdminEvents(club?._id);
  const { create, uploadPoster, isLoading: creating } = useCreateEvent();
  const { update, publish, deleteEvent, isLoading: updating } = useUpdateEvent();
  const { generate, isLoading: generating } = useGenerateDescription();

  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [tagInput, setTagInput] = useState('');
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [regFormData, setRegFormData] = useState({ registrationForm: [], registrationType: 'individual', teamConfig: undefined });

  const openCreate = () => {
    setEditingEvent(null);
    setForm({ ...EMPTY_FORM, club: club?._id });
    setPosterFile(null);
    setPosterPreview('');
    setRegFormData({ registrationForm: [], registrationType: 'individual', teamConfig: undefined });
    setSubmitError('');
    setShowModal(true);
  };

  const openEdit = (event) => {
    setEditingEvent(event);
    setForm({
      title: event.title || '',
      description: event.description || '',
      type: event.type || 'workshop',
      category: event.category || 'technical',
      startDate: event.startDate ? new Date(event.startDate).toISOString().slice(0, 16) : '',
      endDate: event.endDate ? new Date(event.endDate).toISOString().slice(0, 16) : '',
      locationType: event.locationType || 'physical',
      location: event.location || '',
      meetingLink: event.meetingLink || '',
      registrationRequired: event.registrationRequired ?? true,
      registrationDeadline: event.registrationDeadline ? new Date(event.registrationDeadline).toISOString().slice(0, 16) : '',
      capacity: event.capacity || '',
      tags: event.tags || [],
      visibility: event.visibility || 'public',
      contactName: event.contactPerson?.name || '',
      contactEmail: event.contactPerson?.email || '',
      contactPhone: event.contactPerson?.phone || '',
    });
    setPosterPreview(event.posterUrl || '');
    setPosterFile(null);
    setRegFormData({
      registrationForm: event.registrationForm || [],
      registrationType: event.registrationType || 'individual',
      teamConfig: event.teamConfig || { minSize: 2, maxSize: 5 },
    });
    setSubmitError('');
    setShowModal(true);
  };

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleAddTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      setForm(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag) => setForm(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));

  const handlePosterChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPosterFile(file);
      setPosterPreview(URL.createObjectURL(file));
    }
  };

  const handleGenerateDescription = async () => {
    if (!form.title) return;
    const result = await generate({ title: form.title, type: form.type, category: form.category, tags: form.tags, clubName: club?.name });
    if (result.success) handleChange('description', result.description);
  };

  const handleSubmit = async () => {
    setSubmitError('');
    if (!club?._id) { setSubmitError('Club not loaded yet. Please wait.'); return; }
    if (!form.title || !form.description || !form.startDate || !form.endDate) {
      setSubmitError('Title, description, start date and end date are required.');
      return;
    }

    const data = {
      title: form.title,
      description: form.description,
      type: form.type,
      category: form.category,
      club: club._id,
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
      locationType: form.locationType,
      registrationRequired: form.registrationRequired,
      visibility: form.visibility,
      tags: form.tags,
    };
    if (form.location) data.location = form.location;
    if (form.meetingLink) data.meetingLink = form.meetingLink;
    if (form.capacity) data.capacity = Number(form.capacity);
    if (form.registrationDeadline) data.registrationDeadline = new Date(form.registrationDeadline).toISOString();
    if (form.contactName || form.contactEmail) {
      data.contactPerson = {};
      if (form.contactName) data.contactPerson.name = form.contactName;
      if (form.contactEmail) data.contactPerson.email = form.contactEmail;
      if (form.contactPhone) data.contactPerson.phone = form.contactPhone;
    }

    // Registration form builder data
    if (form.registrationRequired) {
      data.registrationType = regFormData.registrationType || 'individual';
      if (regFormData.registrationForm?.length > 0) {
        data.registrationForm = regFormData.registrationForm;
      }
      if (regFormData.registrationType === 'team' && regFormData.teamConfig) {
        data.teamConfig = regFormData.teamConfig;
      }
    }

    let result;
    if (editingEvent) {
      result = await update(editingEvent._id, data);
    } else {
      result = await create(data);
    }

    if (result.success) {
      const eventId = result.data?.event?._id || result.data?._id || editingEvent?._id;
      if (posterFile && eventId) await uploadPoster(eventId, posterFile);
      setShowModal(false);
      setSubmitError('');
      refetch();
    } else {
      setSubmitError(result.error || 'Failed to save event.');
    }
  };

  const handlePublish = async (eventId) => {
    await publish(eventId);
    refetch();
  };

  const handleDelete = async (eventId) => {
    await deleteEvent(eventId);
    setDeleteConfirmId(null);
    refetch();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{events.length} events</p>
        <button
          onClick={openCreate}
          disabled={club?.status === 'pending'}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-40"
        >
          <Plus size={16} /> Create Event
        </button>
      </div>

      {/* Events table */}
      {isLoading ? (
        <div className="space-y-3">{[0,1,2].map(i => <div key={i} className="h-16 rounded-xl bg-white/[0.04] animate-pulse" />)}</div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 rounded-xl bg-white/[0.02] border border-white/[0.04]">
          <CalendarDays size={32} className="mx-auto text-gray-600 mb-3" />
          <p className="text-sm text-gray-400">No events created yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium">Event</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium hidden md:table-cell">Type</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium hidden sm:table-cell">Date</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 font-medium hidden sm:table-cell">Regs</th>
                <th className="text-right px-4 py-3 text-xs text-gray-500 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => {
                const st = getEventStatusStyle(event.status);
                const tc = getEventTypeColor(event.type);
                return (
                  <tr key={event._id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-white/[0.06] shrink-0">
                          {event.posterUrl ? <img src={event.posterUrl} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-violet-500/20 flex items-center justify-center"><Image size={14} className="text-gray-600" /></div>}
                        </div>
                        <span className="font-medium text-white line-clamp-1">{event.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${tc.bg} ${tc.text}`}>{event.type}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs hidden sm:table-cell">{formatDate(event.startDate)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${st.bg} ${st.text}`}>{st.label}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs hidden sm:table-cell">{event.currentRegistrations || 0}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/events/${event._id}`} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all"><Eye size={14} /></Link>
                        <button onClick={() => openEdit(event)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all"><Edit3 size={14} /></button>
                        {event.status === 'draft' && (
                          <button onClick={() => handlePublish(event._id)} className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10 transition-all"><Send size={14} /></button>
                        )}
                        {deleteConfirmId === event._id ? (
                          <div className="flex gap-1">
                            <button onClick={() => handleDelete(event._id)} className="px-2 py-1 rounded text-[10px] font-semibold bg-red-500/15 text-red-400">Delete</button>
                            <button onClick={() => setDeleteConfirmId(null)} className="px-2 py-1 rounded text-[10px] text-gray-400">Cancel</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteConfirmId(event._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"><Trash2 size={14} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-hidden" onClick={() => setShowModal(false)}>
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} className="w-full max-w-2xl bg-[#12121a] border border-white/[0.08] rounded-2xl flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
              {/* Fixed header */}
              <div className="flex items-center justify-between p-5 sm:p-6 pb-4 border-b border-white/[0.06] shrink-0">
                <h2 className="text-lg font-bold text-white">{editingEvent ? 'Edit Event' : 'Create Event'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06]"><X size={18} /></button>
              </div>

              {/* Scrollable form body */}
              <div data-lenis-prevent className="overflow-y-auto min-h-0 flex-1 p-5 sm:p-6 pt-4 space-y-4 overscroll-contain" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(124,58,237,0.3) transparent' }}>
                <FieldGroup label="Title *">
                  <input type="text" value={form.title} onChange={(e) => handleChange('title', e.target.value)} className="form-input" placeholder="Event title" />
                </FieldGroup>

                <FieldGroup label="Description *">
                  <div className="flex justify-end mb-1">
                    <button onClick={handleGenerateDescription} disabled={generating || !form.title} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/10 text-violet-400 text-[11px] font-medium border border-violet-500/20 hover:bg-violet-500/20 transition-all disabled:opacity-40">
                      {generating ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                      Generate with AI
                    </button>
                  </div>
                  <textarea value={form.description} onChange={(e) => handleChange('description', e.target.value.slice(0, 5000))} rows={5} className="form-input resize-none" placeholder="Event description..." />
                  <span className="text-[10px] text-gray-600">{form.description.length}/5000</span>
                </FieldGroup>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FieldGroup label="Type">
                    <select value={form.type} onChange={(e) => handleChange('type', e.target.value)} className="form-input">{EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select>
                  </FieldGroup>
                  <FieldGroup label="Category">
                    <select value={form.category} onChange={(e) => handleChange('category', e.target.value)} className="form-input">{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select>
                  </FieldGroup>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FieldGroup label="Start Date & Time"><input type="datetime-local" value={form.startDate} onChange={(e) => handleChange('startDate', e.target.value)} className="form-input" /></FieldGroup>
                  <FieldGroup label="End Date & Time"><input type="datetime-local" value={form.endDate} onChange={(e) => handleChange('endDate', e.target.value)} className="form-input" /></FieldGroup>
                </div>

                <FieldGroup label="Location Type">
                  <div className="flex gap-3">
                    {['physical', 'online', 'hybrid'].map(lt => (
                      <button key={lt} onClick={() => handleChange('locationType', lt)} className={`px-4 py-2 rounded-lg text-xs font-medium capitalize transition-all ${form.locationType === lt ? 'bg-violet-500/15 text-violet-400 border border-violet-500/20' : 'bg-white/[0.04] text-gray-400 border border-white/[0.06]'}`}>{lt}</button>
                    ))}
                  </div>
                </FieldGroup>

                {(form.locationType === 'physical' || form.locationType === 'hybrid') && (
                  <FieldGroup label="Physical Location"><input type="text" value={form.location} onChange={(e) => handleChange('location', e.target.value)} className="form-input" placeholder="Building, Room number" /></FieldGroup>
                )}
                {(form.locationType === 'online' || form.locationType === 'hybrid') && (
                  <FieldGroup label="Meeting Link"><input type="url" value={form.meetingLink} onChange={(e) => handleChange('meetingLink', e.target.value)} className="form-input" placeholder="https://meet.google.com/..." /></FieldGroup>
                )}

                <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-sm text-white">Registration Required</span>
                  <button onClick={() => handleChange('registrationRequired', !form.registrationRequired)} className={`w-11 h-6 rounded-full transition-all relative ${form.registrationRequired ? 'bg-violet-500' : 'bg-white/[0.08]'}`}>
                    <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all ${form.registrationRequired ? 'left-5' : 'left-0.5'}`} />
                  </button>
                </div>

                {form.registrationRequired && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FieldGroup label="Registration Deadline"><input type="datetime-local" value={form.registrationDeadline} onChange={(e) => handleChange('registrationDeadline', e.target.value)} className="form-input" /></FieldGroup>
                      <FieldGroup label="Capacity (empty = unlimited)"><input type="number" value={form.capacity} onChange={(e) => handleChange('capacity', e.target.value)} className="form-input" placeholder="e.g. 100" /></FieldGroup>
                    </div>

                    {/* Registration Form Builder */}
                    <div className="p-4 rounded-xl bg-violet-500/5 border border-violet-500/10">
                      <p className="text-sm font-semibold text-violet-400 mb-4">Registration Form Builder</p>
                      <RegistrationFormBuilder
                        initialForm={regFormData.registrationForm}
                        registrationType={regFormData.registrationType}
                        teamConfig={regFormData.teamConfig || { minSize: 2, maxSize: 5 }}
                        onChange={setRegFormData}
                      />
                    </div>
                  </>
                )}

                <FieldGroup label="Tags">
                  <div className="flex gap-2 mb-2 flex-wrap">
                    {form.tags.map(tag => (
                      <span key={tag} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-400 text-xs border border-violet-500/20">
                        {tag} <button onClick={() => handleRemoveTag(tag)}><X size={10} /></button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())} className="form-input flex-1" placeholder="Add tag..." />
                    <button onClick={handleAddTag} className="px-3 py-2 rounded-lg bg-white/[0.06] text-gray-300 text-xs hover:bg-white/[0.1]">Add</button>
                  </div>
                </FieldGroup>

                <FieldGroup label="Visibility">
                  <select value={form.visibility} onChange={(e) => handleChange('visibility', e.target.value)} className="form-input">
                    {VISIBILITIES.map(v => <option key={v} value={v}>{v.replace('_', ' ')}</option>)}
                  </select>
                </FieldGroup>

                <FieldGroup label="Event Poster (optional)">
                  <div className="relative border-2 border-dashed border-white/[0.08] rounded-xl p-4 text-center hover:border-violet-500/30 transition-all cursor-pointer" onClick={() => document.getElementById('poster-upload')?.click()}>
                    {posterPreview ? (
                      <img src={posterPreview} alt="" className="w-full h-40 object-cover rounded-lg" />
                    ) : (
                      <div className="py-4">
                        <Upload size={20} className="mx-auto text-gray-600 mb-1" />
                        <p className="text-xs text-gray-500">Click to upload poster (optional)</p>
                      </div>
                    )}
                    <input id="poster-upload" type="file" accept="image/*" className="hidden" onChange={handlePosterChange} />
                  </div>
                </FieldGroup>

                <FieldGroup label="Contact Person (optional)">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input type="text" value={form.contactName} onChange={(e) => handleChange('contactName', e.target.value)} className="form-input" placeholder="Name" />
                    <input type="email" value={form.contactEmail} onChange={(e) => handleChange('contactEmail', e.target.value)} className="form-input" placeholder="Email" />
                    <input type="tel" value={form.contactPhone} onChange={(e) => handleChange('contactPhone', e.target.value)} className="form-input" placeholder="Phone" />
                  </div>
                </FieldGroup>
              </div>

              {/* Fixed footer */}
              <div className="p-5 sm:p-6 pt-4 border-t border-white/[0.06] shrink-0">
                {submitError && (
                  <div className="mb-3 p-3 rounded-xl bg-red-500/15 border border-red-500/20 text-sm text-red-400">{submitError}</div>
                )}
                <div className="flex justify-end gap-3">
                  <button onClick={() => { setShowModal(false); setSubmitError(''); }} className="px-5 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white transition-colors">Cancel</button>
                  <button onClick={handleSubmit} disabled={creating || updating || !form.title || !club?._id} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40">
                    {(creating || updating) ? <Loader2 size={14} className="animate-spin" /> : null}
                    {editingEvent ? 'Save Changes' : 'Create Event'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .form-input { width: 100%; padding: 0.625rem 1rem; border-radius: 0.75rem; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06); color: white; font-size: 0.875rem; outline: none; transition: all 0.2s; }
        .form-input:focus { border-color: rgba(124,58,237,0.4); box-shadow: 0 0 0 1px rgba(124,58,237,0.15); }
        .form-input::placeholder { color: rgba(107,114,128,1); }
        select.form-input { appearance: none; cursor: pointer; }
        .overflow-y-auto::-webkit-scrollbar { width: 6px; }
        .overflow-y-auto::-webkit-scrollbar-track { background: transparent; }
        .overflow-y-auto::-webkit-scrollbar-thumb { background: rgba(124,58,237,0.3); border-radius: 3px; }
        .overflow-y-auto::-webkit-scrollbar-thumb:hover { background: rgba(124,58,237,0.5); }
      `}</style>
    </div>
  );
};

const FieldGroup = ({ label, children }) => (
  <div>
    <label className="block text-xs text-gray-400 font-medium mb-1.5">{label}</label>
    {children}
  </div>
);

export default EventsManager;

import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Save, Camera, Upload, Loader2, X, Globe, Linkedin, Instagram, User, Mail, Building2
} from 'lucide-react';
import { useUpdateClub } from '../../hooks/useClubAdmin';

const CATEGORIES = ['technical', 'cultural', 'sports', 'literary', 'social', 'entrepreneurship', 'other'];

const ClubSettings = ({ club, onClubUpdated }) => {
  const { updateClub, uploadLogo, uploadBanner, isLoading } = useUpdateClub();
  const logoRef = useRef(null);
  const bannerRef = useRef(null);

  const [form, setForm] = useState({
    name: '', description: '', category: 'technical', contactEmail: '',
    instagram: '', linkedin: '', website: '',
    advisorName: '', advisorEmail: '', advisorDepartment: '',
    tags: [],
  });
  const [tagInput, setTagInput] = useState('');
  const [logoPreview, setLogoPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');

  // Sync form when club data loads or changes
  React.useEffect(() => {
    if (!club) return;
    setForm({
      name: club.name || '',
      description: club.description || '',
      category: club.category || 'technical',
      contactEmail: club.contactEmail || '',
      instagram: club.socialLinks?.instagram || '',
      linkedin: club.socialLinks?.linkedin || '',
      website: club.socialLinks?.website || '',
      advisorName: club.facultyAdvisor?.name || '',
      advisorEmail: club.facultyAdvisor?.email || '',
      advisorDepartment: club.facultyAdvisor?.department || '',
      tags: club.tags || [],
    });
    setLogoPreview(club.logoUrl && club.logoUrl.startsWith('http') ? club.logoUrl : '');
    setBannerPreview(club.bannerUrl && club.bannerUrl.startsWith('http') ? club.bannerUrl : '');
  }, [club]);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));
  const showMsg = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 4000); };

  const handleAddTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      setForm(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      setTagInput('');
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !club?._id) return;
    setLogoPreview(URL.createObjectURL(file));
    const result = await uploadLogo(club._id, file);
    if (result.success) {
      showMsg('Logo updated!');
      onClubUpdated?.();
    } else {
      showMsg(result.error || 'Logo upload failed', 'error');
    }
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !club?._id) return;
    setBannerPreview(URL.createObjectURL(file));
    const result = await uploadBanner(club._id, file);
    if (result.success) {
      showMsg('Banner updated!');
      onClubUpdated?.();
    } else {
      showMsg(result.error || 'Banner upload failed', 'error');
    }
  };

  const handleSave = async () => {
    const data = {
      name: form.name,
      description: form.description,
      category: form.category,
      contactEmail: form.contactEmail,
      tags: form.tags,
      socialLinks: {
        instagram: form.instagram,
        linkedin: form.linkedin,
        website: form.website,
      },
      facultyAdvisor: {
        name: form.advisorName,
        email: form.advisorEmail,
        department: form.advisorDepartment,
      },
    };
    const result = await updateClub(club._id, data);
    if (result.success) {
      onClubUpdated?.();
      showMsg('Settings saved!');
    } else {
      showMsg(result.error || 'Failed to save settings', 'error');
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      {/* Club identifier */}
      <div className="flex items-center gap-3 p-4 rounded-xl bg-violet-500/10 border border-violet-500/20">
        <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/[0.06] ring-2 ring-violet-500/30 shrink-0 flex items-center justify-center">
          {club?.logoUrl && club.logoUrl.startsWith('http') ? (
            <img src={club.logoUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-violet-400 font-bold text-sm">{club?.name?.charAt(0)}</span>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{club?.name || 'Club'}</p>
          <p className="text-[11px] text-violet-400">Editing settings for this club</p>
        </div>
      </div>

      {/* Banner upload */}
      <Section title={`${club?.name || 'Club'} Banner`}>
        <div
          className="relative h-36 rounded-xl overflow-hidden border-2 border-dashed border-white/[0.08] cursor-pointer hover:border-violet-500/30 transition-all"
          onClick={() => bannerRef.current?.click()}
        >
          {bannerPreview ? (
            <img src={bannerPreview} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-white/[0.02]">
              <div className="text-center">
                <Upload size={20} className="mx-auto text-gray-600 mb-1" />
                <p className="text-xs text-gray-500">Upload banner (1200×400 recommended)</p>
              </div>
            </div>
          )}
          <input ref={bannerRef} type="file" accept="image/*" className="hidden" onChange={handleBannerUpload} />
        </div>
      </Section>

      {/* Logo + Name */}
      <Section title={`${club?.name || 'Club'} Profile`}>
        <div className="flex items-center gap-5 mb-6">
          <div
            className="relative w-20 h-20 rounded-xl overflow-hidden bg-white/[0.06] ring-2 ring-violet-500/30 cursor-pointer group"
            onClick={() => logoRef.current?.click()}
          >
            {logoPreview ? (
              <img src={logoPreview} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-violet-400 font-bold text-2xl">
                {form.name?.charAt(0) || '?'}
              </div>
            )}
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera size={18} className="text-white" />
            </div>
            <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-gray-400 mb-1">Club Name</label>
            <input type="text" value={form.name} onChange={(e) => handleChange('name', e.target.value)} className="form-input" />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Description <span className="text-gray-600">{form.description.length}/1000</span></label>
            <textarea value={form.description} onChange={(e) => handleChange('description', e.target.value.slice(0, 1000))} rows={4} className="form-input resize-none" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Category</label>
              <select value={form.category} onChange={(e) => handleChange('category', e.target.value)} className="form-input">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Contact Email</label>
              <input type="email" value={form.contactEmail} onChange={(e) => handleChange('contactEmail', e.target.value)} className="form-input" placeholder="club@email.com" />
            </div>
          </div>
        </div>
      </Section>

      {/* Social Links */}
      <Section title="Social Links">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Instagram size={16} className="text-pink-400 shrink-0" />
            <input type="url" value={form.instagram} onChange={(e) => handleChange('instagram', e.target.value)} className="form-input" placeholder="Instagram URL" />
          </div>
          <div className="flex items-center gap-3">
            <Linkedin size={16} className="text-blue-400 shrink-0" />
            <input type="url" value={form.linkedin} onChange={(e) => handleChange('linkedin', e.target.value)} className="form-input" placeholder="LinkedIn URL" />
          </div>
          <div className="flex items-center gap-3">
            <Globe size={16} className="text-gray-400 shrink-0" />
            <input type="url" value={form.website} onChange={(e) => handleChange('website', e.target.value)} className="form-input" placeholder="Website URL" />
          </div>
        </div>
      </Section>

      {/* Faculty Advisor */}
      <Section title="Faculty Advisor">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <User size={16} className="text-gray-500 shrink-0" />
            <input type="text" value={form.advisorName} onChange={(e) => handleChange('advisorName', e.target.value)} className="form-input" placeholder="Advisor name" />
          </div>
          <div className="flex items-center gap-3">
            <Mail size={16} className="text-gray-500 shrink-0" />
            <input type="email" value={form.advisorEmail} onChange={(e) => handleChange('advisorEmail', e.target.value)} className="form-input" placeholder="Advisor email" />
          </div>
          <div className="flex items-center gap-3">
            <Building2 size={16} className="text-gray-500 shrink-0" />
            <input type="text" value={form.advisorDepartment} onChange={(e) => handleChange('advisorDepartment', e.target.value)} className="form-input" placeholder="Advisor department" />
          </div>
        </div>
      </Section>

      {/* Tags */}
      <Section title="Tags">
        <div className="flex gap-2 mb-3 flex-wrap">
          {form.tags.map(tag => (
            <span key={tag} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-400 text-xs border border-violet-500/20">
              {tag} <button onClick={() => setForm(p => ({ ...p, tags: p.tags.filter(t => t !== tag) }))}><X size={10} /></button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())} className="form-input flex-1" placeholder="Add tag..." />
          <button onClick={handleAddTag} className="px-3 py-2 rounded-lg bg-white/[0.06] text-gray-300 text-xs hover:bg-white/[0.1]">Add</button>
        </div>
      </Section>

      {/* Save */}
      {msg.text && (
        <motion.div
          initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
          className={`p-3 rounded-xl text-sm font-medium flex items-center gap-2 ${
            msg.type === 'error'
              ? 'bg-red-500/15 text-red-400 border border-red-500/20'
              : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
          }`}
        >
          {msg.text}
        </motion.div>
      )}
      <button
        onClick={handleSave}
        disabled={isLoading}
        className="flex items-center gap-2 px-6 py-3 sm:py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 w-full sm:w-auto justify-center"
      >
        {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
        Save Settings
      </button>

      <style>{`
        .form-input { width: 100%; padding: 0.75rem 1rem; border-radius: 0.75rem; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06); color: white; font-size: 0.875rem; outline: none; transition: all 0.2s; }
        .form-input:focus { border-color: rgba(124,58,237,0.4); box-shadow: 0 0 0 1px rgba(124,58,237,0.15); }
        .form-input::placeholder { color: rgba(107,114,128,1); }
        select.form-input { appearance: none; cursor: pointer; }
        @media (min-width: 640px) { .form-input { padding: 0.625rem 1rem; } }
      `}</style>
    </div>
  );
};

const Section = ({ title, children }) => (
  <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
    <h3 className="text-base font-semibold text-white mb-4">{title}</h3>
    {children}
  </div>
);

export default ClubSettings;

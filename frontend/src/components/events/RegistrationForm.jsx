import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, User, Plus, Trash2, Loader2, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

export default function RegistrationForm({ event, onSubmit, isLoading }) {
  const isTeam = event.registrationType === 'team';
  const fields = event.registrationForm || [];
  const teamFields = fields.filter(f => f.perMember);
  const generalFields = fields.filter(f => !f.perMember);
  const minSize = event.teamConfig?.minSize || 2;
  const maxSize = event.teamConfig?.maxSize || 5;

  const [formResponses, setFormResponses] = useState({});
  const [teamName, setTeamName] = useState('');
  const [teamMembers, setTeamMembers] = useState(
    isTeam ? Array.from({ length: minSize }, () => ({ name: '', email: '', phone: '', role: '', formResponses: {} })) : []
  );
  const [errors, setErrors] = useState({});

  const updateResponse = (fieldId, value) => {
    setFormResponses(prev => ({ ...prev, [fieldId]: value }));
    setErrors(prev => { const n = { ...prev }; delete n[fieldId]; return n; });
  };

  const updateMember = (index, key, value) => {
    setTeamMembers(prev => prev.map((m, i) => i === index ? { ...m, [key]: value } : m));
  };

  const updateMemberResponse = (index, fieldId, value) => {
    setTeamMembers(prev => prev.map((m, i) =>
      i === index ? { ...m, formResponses: { ...m.formResponses, [fieldId]: value } } : m
    ));
  };

  const addMember = () => {
    if (teamMembers.length >= maxSize) return;
    setTeamMembers(prev => [...prev, { name: '', email: '', phone: '', role: '', formResponses: {} }]);
  };

  const removeMember = (index) => {
    if (teamMembers.length <= minSize) return;
    setTeamMembers(prev => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const errs = {};

    // Validate general fields
    for (const field of generalFields) {
      if (field.required && !formResponses[field.fieldId]?.toString().trim()) {
        errs[field.fieldId] = `${field.label} is required`;
      }
    }

    // Validate team
    if (isTeam) {
      if (!teamName.trim()) errs.teamName = 'Team name is required';
      teamMembers.forEach((m, i) => {
        if (!m.name.trim()) errs[`member_${i}_name`] = `Member ${i + 1} name is required`;
      });
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      formResponses,
      ...(isTeam ? { teamName, teamMembers } : {}),
    });
  };

  const renderField = (field, value, onChange) => {
    const baseClass = "w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-all placeholder-gray-500";

    switch (field.type) {
      case 'textarea':
        return <textarea value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} rows={3} className={baseClass + " resize-none"} />;
      case 'select':
        return (
          <select value={value || ''} onChange={(e) => onChange(e.target.value)} className={baseClass + " appearance-none cursor-pointer"}>
            <option value="">{field.placeholder || 'Select...'}</option>
            {(field.options || []).map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
          </select>
        );
      case 'radio':
        return (
          <div className="flex flex-wrap gap-3">
            {(field.options || []).map((opt, i) => (
              <label key={i} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name={field.fieldId} value={opt} checked={value === opt}
                  onChange={() => onChange(opt)}
                  className="w-4 h-4 text-violet-500 bg-white/[0.05] border-gray-600 focus:ring-violet-500/30" />
                <span className="text-sm text-gray-300">{opt}</span>
              </label>
            ))}
          </div>
        );
      case 'checkbox':
        return (
          <div className="flex flex-wrap gap-3">
            {(field.options || []).map((opt, i) => {
              const checked = Array.isArray(value) ? value.includes(opt) : false;
              return (
                <label key={i} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={checked}
                    onChange={() => {
                      const arr = Array.isArray(value) ? [...value] : [];
                      if (checked) onChange(arr.filter(v => v !== opt));
                      else onChange([...arr, opt]);
                    }}
                    className="w-4 h-4 rounded text-violet-500 bg-white/[0.05] border-gray-600 focus:ring-violet-500/30" />
                  <span className="text-sm text-gray-300">{opt}</span>
                </label>
              );
            })}
          </div>
        );
      case 'number':
        return <input type="number" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} className={baseClass} />;
      case 'email':
        return <input type="email" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder || 'email@example.com'} className={baseClass} />;
      case 'phone':
        return <input type="tel" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder || '+91 XXXXX XXXXX'} className={baseClass} />;
      case 'file':
        return <input type="file" onChange={(e) => onChange(e.target.files?.[0]?.name || '')} className="text-sm text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-violet-500/15 file:text-violet-400 hover:file:bg-violet-500/25 cursor-pointer" />;
      default:
        return <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} className={baseClass} />;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Registration Type Badge */}
      <div className="flex items-center gap-2 text-sm">
        {isTeam ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/20 text-cyan-400 text-xs font-medium">
            <Users size={14} /> Team Registration ({minSize}-{maxSize} members)
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500/15 border border-violet-500/20 text-violet-400 text-xs font-medium">
            <User size={14} /> Individual Registration
          </span>
        )}
      </div>

      {/* Confirmation for simple registrations */}
      {!isTeam && generalFields.length === 0 && (
        <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm text-gray-400">
          <p className="text-white font-medium mb-1">Confirm your registration</p>
          <p>You're about to register for <span className="text-violet-400 font-medium">{event.title}</span>. Click the button below to confirm.</p>
        </div>
      )}

      {/* Team Name */}
      {isTeam && (
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Team Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text" value={teamName} onChange={(e) => { setTeamName(e.target.value); setErrors(prev => { const n = { ...prev }; delete n.teamName; return n; }); }}
            placeholder="Enter your team name"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-all placeholder-gray-500"
          />
          {errors.teamName && <p className="text-xs text-red-400 mt-1">{errors.teamName}</p>}
        </div>
      )}

      {/* General Form Fields */}
      {generalFields.length > 0 && (
        <div className="space-y-4">
          {generalFields.map(field => (
            <div key={field.fieldId}>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                {field.label}
                {field.required && <span className="text-red-400 ml-1">*</span>}
              </label>
              {renderField(field, formResponses[field.fieldId], (val) => updateResponse(field.fieldId, val))}
              {errors[field.fieldId] && <p className="text-xs text-red-400 mt-1">{errors[field.fieldId]}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Team Members */}
      {isTeam && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">
              Team Members ({teamMembers.length}/{maxSize})
            </label>
            {teamMembers.length < maxSize && (
              <button type="button" onClick={addMember}
                className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-colors">
                <Plus size={14} /> Add Member
              </button>
            )}
          </div>

          {teamMembers.map((member, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white">Member {i + 1}{i === 0 ? ' (Team Lead)' : ''}</p>
                {teamMembers.length > minSize && (
                  <button type="button" onClick={() => removeMember(i)}
                    className="p-1 text-gray-500 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Name <span className="text-red-400">*</span></label>
                  <input type="text" value={member.name} onChange={(e) => updateMember(i, 'name', e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40" />
                  {errors[`member_${i}_name`] && <p className="text-xs text-red-400 mt-1">{errors[`member_${i}_name`]}</p>}
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Email</label>
                  <input type="email" value={member.email} onChange={(e) => updateMember(i, 'email', e.target.value)}
                    placeholder="email@example.com"
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Phone</label>
                  <input type="tel" value={member.phone} onChange={(e) => updateMember(i, 'phone', e.target.value)}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Role in Team</label>
                  <input type="text" value={member.role} onChange={(e) => updateMember(i, 'role', e.target.value)}
                    placeholder="e.g. Developer, Designer"
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40" />
                </div>
              </div>

              {/* Per-member custom fields */}
              {teamFields.map(field => (
                <div key={field.fieldId}>
                  <label className="text-xs text-gray-500 mb-1 block">
                    {field.label}
                    {field.required && <span className="text-red-400 ml-1">*</span>}
                  </label>
                  {renderField(field, member.formResponses?.[field.fieldId], (val) => updateMemberResponse(i, field.fieldId, val))}
                </div>
              ))}
            </motion.div>
          ))}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <><Loader2 size={16} className="animate-spin" /> Registering...</>
        ) : isTeam ? (
          <><Users size={16} /> Register Team</>
        ) : (
          'Register Now'
        )}
      </button>
    </form>
  );
}

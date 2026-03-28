import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Trash2, GripVertical, ChevronDown, ChevronUp, Users, User,
  Type, Mail, Hash, Phone, FileText, List, CheckSquare, CircleDot, Upload
} from 'lucide-react';

const FIELD_TYPES = [
  { value: 'text', label: 'Short Text', icon: Type },
  { value: 'textarea', label: 'Long Text', icon: FileText },
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'number', label: 'Number', icon: Hash },
  { value: 'phone', label: 'Phone', icon: Phone },
  { value: 'select', label: 'Dropdown', icon: List },
  { value: 'radio', label: 'Single Choice', icon: CircleDot },
  { value: 'checkbox', label: 'Multiple Choice', icon: CheckSquare },
  { value: 'file', label: 'File Upload', icon: Upload },
];

const generateId = () => 'field_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);

export default function RegistrationFormBuilder({ initialForm = [], registrationType = 'individual', teamConfig = { minSize: 2, maxSize: 5 }, onChange }) {
  const [fields, setFields] = useState(initialForm.length > 0 ? initialForm : []);
  const [regType, setRegType] = useState(registrationType);
  const [team, setTeam] = useState(teamConfig);
  const [expandedField, setExpandedField] = useState(null);

  const notify = (updatedFields, updatedType, updatedTeam) => {
    onChange?.({
      registrationForm: updatedFields,
      registrationType: updatedType ?? regType,
      teamConfig: updatedType === 'team' || regType === 'team' ? (updatedTeam ?? team) : undefined,
    });
  };

  const addField = () => {
    const newField = {
      fieldId: generateId(),
      label: '',
      type: 'text',
      placeholder: '',
      required: false,
      options: [],
      validation: {},
      perMember: false,
      order: fields.length,
    };
    const updated = [...fields, newField];
    setFields(updated);
    setExpandedField(newField.fieldId);
    notify(updated);
  };

  const updateField = (fieldId, key, value) => {
    const updated = fields.map(f => f.fieldId === fieldId ? { ...f, [key]: value } : f);
    setFields(updated);
    notify(updated);
  };

  const removeField = (fieldId) => {
    const updated = fields.filter(f => f.fieldId !== fieldId);
    setFields(updated);
    notify(updated);
  };

  const moveField = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= fields.length) return;
    const updated = [...fields];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    updated.forEach((f, i) => f.order = i);
    setFields(updated);
    notify(updated);
  };

  const updateRegType = (type) => {
    setRegType(type);
    notify(fields, type, team);
  };

  const updateTeamConfig = (key, value) => {
    const updated = { ...team, [key]: value };
    setTeam(updated);
    notify(fields, regType, updated);
  };

  const addOption = (fieldId) => {
    const field = fields.find(f => f.fieldId === fieldId);
    if (!field) return;
    updateField(fieldId, 'options', [...(field.options || []), '']);
  };

  const updateOption = (fieldId, optIndex, value) => {
    const field = fields.find(f => f.fieldId === fieldId);
    if (!field) return;
    const opts = [...(field.options || [])];
    opts[optIndex] = value;
    updateField(fieldId, 'options', opts);
  };

  const removeOption = (fieldId, optIndex) => {
    const field = fields.find(f => f.fieldId === fieldId);
    if (!field) return;
    updateField(fieldId, 'options', field.options.filter((_, i) => i !== optIndex));
  };

  const hasOptions = (type) => ['select', 'radio', 'checkbox'].includes(type);

  return (
    <div className="space-y-6">
      {/* Registration Type Toggle */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-3">Registration Type</label>
        <div className="flex gap-3">
          {[
            { value: 'individual', label: 'Individual', icon: User },
            { value: 'team', label: 'Team', icon: Users },
          ].map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateRegType(opt.value)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all border ${
                regType === opt.value
                  ? 'bg-violet-500/15 border-violet-500/30 text-violet-400'
                  : 'bg-white/[0.03] border-white/[0.06] text-gray-400 hover:bg-white/[0.05]'
              }`}
            >
              <opt.icon size={18} />
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Team Config */}
      <AnimatePresence>
        {regType === 'team' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/15 space-y-3">
              <p className="text-sm font-medium text-cyan-400">Team Settings</p>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 mb-1 block">Min Team Size</label>
                  <input
                    type="number"
                    min={2} max={20}
                    value={team.minSize}
                    onChange={(e) => updateTeamConfig('minSize', parseInt(e.target.value) || 2)}
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-cyan-500/40"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-500 mb-1 block">Max Team Size</label>
                  <input
                    type="number"
                    min={2} max={50}
                    value={team.maxSize}
                    onChange={(e) => updateTeamConfig('maxSize', parseInt(e.target.value) || 5)}
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-cyan-500/40"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form Fields */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-gray-300">Registration Form Fields</label>
          <span className="text-xs text-gray-500">{fields.length} field{fields.length !== 1 ? 's' : ''}</span>
        </div>

        {fields.length === 0 ? (
          <div className="text-center py-10 rounded-xl border border-dashed border-white/[0.08] bg-white/[0.01]">
            <FileText size={24} className="mx-auto text-gray-600 mb-2" />
            <p className="text-sm text-gray-500 mb-1">No custom fields yet</p>
            <p className="text-xs text-gray-600">Default fields (name, email) are collected automatically</p>
          </div>
        ) : (
          <div className="space-y-2">
            {fields.map((field, index) => {
              const isExpanded = expandedField === field.fieldId;
              const TypeIcon = FIELD_TYPES.find(t => t.value === field.type)?.icon || Type;

              return (
                <motion.div
                  key={field.fieldId}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl bg-white/[0.03] border border-white/[0.06] overflow-hidden"
                >
                  {/* Field Header */}
                  <div
                    className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/[0.02] transition-colors"
                    onClick={() => setExpandedField(isExpanded ? null : field.fieldId)}
                  >
                    <div className="flex flex-col gap-0.5">
                      <button type="button" onClick={(e) => { e.stopPropagation(); moveField(index, -1); }}
                        className="text-gray-600 hover:text-gray-400 disabled:opacity-20" disabled={index === 0}>
                        <ChevronUp size={12} />
                      </button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); moveField(index, 1); }}
                        className="text-gray-600 hover:text-gray-400 disabled:opacity-20" disabled={index === fields.length - 1}>
                        <ChevronDown size={12} />
                      </button>
                    </div>

                    <TypeIcon size={16} className="text-violet-400 shrink-0" />

                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{field.label || 'Untitled Field'}</p>
                      <p className="text-[11px] text-gray-500">
                        {FIELD_TYPES.find(t => t.value === field.type)?.label || field.type}
                        {field.required && <span className="text-red-400 ml-1">*</span>}
                        {field.perMember && <span className="text-cyan-400 ml-1">(per member)</span>}
                      </p>
                    </div>

                    <button type="button" onClick={(e) => { e.stopPropagation(); removeField(field.fieldId); }}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all">
                      <Trash2 size={14} />
                    </button>

                    <ChevronDown size={16} className={`text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>

                  {/* Field Settings */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 pt-2 border-t border-white/[0.04] space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* Label */}
                            <div>
                              <label className="text-xs text-gray-500 mb-1 block">Label *</label>
                              <input
                                type="text" placeholder="e.g. College Name"
                                value={field.label}
                                onChange={(e) => updateField(field.fieldId, 'label', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40"
                              />
                            </div>

                            {/* Type */}
                            <div>
                              <label className="text-xs text-gray-500 mb-1 block">Field Type</label>
                              <select
                                value={field.type}
                                onChange={(e) => updateField(field.fieldId, 'type', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none appearance-none cursor-pointer focus:border-violet-500/40"
                              >
                                {FIELD_TYPES.map(t => (
                                  <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* Placeholder */}
                          <div>
                            <label className="text-xs text-gray-500 mb-1 block">Placeholder</label>
                            <input
                              type="text" placeholder="e.g. Enter your college name"
                              value={field.placeholder || ''}
                              onChange={(e) => updateField(field.fieldId, 'placeholder', e.target.value)}
                              className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40"
                            />
                          </div>

                          {/* Options (for select, radio, checkbox) */}
                          {hasOptions(field.type) && (
                            <div>
                              <label className="text-xs text-gray-500 mb-1 block">Options</label>
                              <div className="space-y-2">
                                {(field.options || []).map((opt, oi) => (
                                  <div key={oi} className="flex gap-2">
                                    <input
                                      type="text" placeholder={`Option ${oi + 1}`}
                                      value={opt}
                                      onChange={(e) => updateOption(field.fieldId, oi, e.target.value)}
                                      className="flex-1 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40"
                                    />
                                    <button type="button" onClick={() => removeOption(field.fieldId, oi)}
                                      className="p-1.5 text-gray-500 hover:text-red-400 transition-colors">
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                ))}
                                <button type="button" onClick={() => addOption(field.fieldId)}
                                  className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
                                  + Add Option
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Toggles */}
                          <div className="flex flex-wrap gap-4 pt-1">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input type="checkbox" checked={field.required}
                                onChange={(e) => updateField(field.fieldId, 'required', e.target.checked)}
                                className="w-4 h-4 rounded border-gray-600 bg-white/[0.05] text-violet-500 focus:ring-violet-500/30"
                              />
                              <span className="text-xs text-gray-400">Required</span>
                            </label>
                            {regType === 'team' && (
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={field.perMember}
                                  onChange={(e) => updateField(field.fieldId, 'perMember', e.target.checked)}
                                  className="w-4 h-4 rounded border-gray-600 bg-white/[0.05] text-cyan-500 focus:ring-cyan-500/30"
                                />
                                <span className="text-xs text-gray-400">Per team member</span>
                              </label>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Add Field Button */}
        <button
          type="button"
          onClick={addField}
          className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-white/[0.1] text-sm font-medium text-gray-400 hover:text-violet-400 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all"
        >
          <Plus size={16} />
          Add Field
        </button>
      </div>
    </div>
  );
}

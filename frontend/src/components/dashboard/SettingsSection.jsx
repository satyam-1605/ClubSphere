import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  User, Camera, Save, Loader2, Eye, EyeOff, AlertTriangle, Trash2,
  Bell, BellOff, Mail, Smartphone, Clock, CalendarDays
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useProfileUpdate, useChangePassword, useDeleteAccount, useSendVerification } from '../../hooks/useDashboard';

const DEPARTMENTS = [
  'Computer Science', 'Information Technology', 'Electronics', 'Mechanical',
  'Civil', 'Biotechnology', 'Chemical', 'Electrical', 'Aerospace',
  'Architecture', 'Commerce', 'Media', 'Humanities', 'Law', 'Other'
];

const INTERESTS = [
  'technology', 'coding', 'web development', 'mobile development', 'ai/ml',
  'data science', 'cybersecurity', 'robotics', 'iot', 'blockchain',
  'music', 'dance', 'art', 'photography', 'film making',
  'sports', 'cricket', 'football', 'basketball', 'badminton',
  'literature', 'debate', 'quiz', 'writing', 'poetry',
  'entrepreneurship', 'finance', 'marketing', 'management',
  'social service', 'environment', 'health', 'travel'
];

const SettingsSection = ({ onInterestsUpdated }) => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const { updateProfile, uploadAvatar, isLoading: profileLoading } = useProfileUpdate();
  const { changePassword, isLoading: pwLoading } = useChangePassword();
  const { deleteAccount, isLoading: delLoading } = useDeleteAccount();
  const { sendVerification, isLoading: verifyLoading } = useSendVerification();
  const [verifyMsg, setVerifyMsg] = useState('');

  const fileRef = useRef(null);

  // Profile form
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    yearOfStudy: user?.yearOfStudy || '',
    department: user?.department || '',
    enrollmentNumber: user?.enrollmentNumber || '',
  });
  const [selectedInterests, setSelectedInterests] = useState(() => (user?.interests || []).map(i => i.toLowerCase()));
  const [profileMsg, setProfileMsg] = useState('');

  // Notification preferences
  const [notifPrefs, setNotifPrefs] = useState({
    email: user?.notificationPreferences?.email ?? true,
    inApp: user?.notificationPreferences?.inApp ?? true,
    eventReminders: user?.notificationPreferences?.eventReminders ?? true,
    newEventAlerts: user?.notificationPreferences?.newEventAlerts ?? true,
  });

  // Password
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState(false);
  const [pwMsg, setPwMsg] = useState('');

  // Delete
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await uploadAvatar(file);
    if (result.success) {
      const url = result.data?.avatarUrl || result.data?.url;
      if (url) updateUser({ ...user, avatarUrl: url });
      setProfileMsg('Avatar updated!');
      setTimeout(() => setProfileMsg(''), 3000);
    }
  };

  const handleProfileSave = async () => {
    const result = await updateProfile(form);
    if (result.success) {
      updateUser({ ...user, ...form });
      setProfileMsg('Profile updated!');
      setTimeout(() => setProfileMsg(''), 3000);
    }
  };

  const toggleInterest = (interest) => {
    setSelectedInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const handleInterestsSave = async () => {
    const result = await updateProfile({ interests: selectedInterests });
    if (result.success) {
      updateUser({ ...user, interests: selectedInterests });
      onInterestsUpdated?.();
      setProfileMsg('Interests saved! Recommendations refreshing...');
      setTimeout(() => setProfileMsg(''), 3000);
    }
  };

  const handleNotifToggle = async (key) => {
    const updated = { ...notifPrefs, [key]: !notifPrefs[key] };
    setNotifPrefs(updated);
    await updateProfile({ notificationPreferences: updated });
  };

  const handlePasswordChange = async () => {
    setPwMsg('');
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg('Passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwMsg('Password must be at least 6 characters');
      return;
    }
    const result = await changePassword({
      currentPassword: pwForm.currentPassword,
      newPassword: pwForm.newPassword,
    });
    if (result.success) {
      await logout();
      navigate('/login');
    } else {
      setPwMsg(result.error || 'Failed to change password');
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') return;
    const result = await deleteAccount();
    if (result.success) {
      await logout();
      navigate('/');
    }
  };

  return (
    <div className="max-w-2xl space-y-10">
      {/* Email Verification Banner */}
      {!user?.isVerified && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="flex items-center gap-3 flex-1">
            <Mail size={20} className="text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-300">Email not verified</p>
              <p className="text-xs text-amber-400/70">Verify your email to access all features like event registration.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {verifyMsg && <span className={`text-xs ${verifyMsg.includes('sent') ? 'text-emerald-400' : 'text-red-400'}`}>{verifyMsg}</span>}
            <button
              onClick={async () => {
                const result = await sendVerification();
                setVerifyMsg(result.success ? 'Email sent! Check inbox.' : (result.error || 'Failed'));
                setTimeout(() => setVerifyMsg(''), 5000);
              }}
              disabled={verifyLoading}
              className="px-4 py-2 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold hover:bg-amber-500/30 transition-all disabled:opacity-50"
            >
              {verifyLoading ? 'Sending...' : 'Verify Email'}
            </button>
          </div>
        </motion.div>
      )}

      {/* Profile */}
      <Section title="Profile" icon={<User size={18} className="text-violet-400" />}>
        {/* Avatar */}
        <div className="flex items-center gap-5 mb-6">
          <div
            className="relative w-20 h-20 rounded-full overflow-hidden bg-white/[0.06] ring-2 ring-violet-500/30 cursor-pointer group"
            onClick={() => fileRef.current?.click()}
          >
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-violet-400 font-bold text-2xl">
                {user?.name?.charAt(0)?.toUpperCase() || '?'}
              </div>
            )}
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera size={18} className="text-white" />
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>
          <div>
            <p className="text-sm text-white font-medium">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
        </div>

        {/* Form fields */}
        <div className="space-y-4">
          <Field label="Name" required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              className="input-base"
            />
          </Field>
          <Field label="Bio" sub={`${form.bio.length}/200`}>
            <textarea
              value={form.bio}
              onChange={(e) => handleFormChange('bio', e.target.value.slice(0, 200))}
              rows={3}
              className="input-base resize-none"
              placeholder="Tell us about yourself..."
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Year of Study">
              <select
                value={form.yearOfStudy}
                onChange={(e) => handleFormChange('yearOfStudy', e.target.value)}
                className="input-base"
              >
                <option value="">Select</option>
                {[1, 2, 3, 4, 5].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </Field>
            <Field label="Department">
              <select
                value={form.department}
                onChange={(e) => handleFormChange('department', e.target.value)}
                className="input-base"
              >
                <option value="">Select</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Enrollment Number">
            <input
              type="text"
              value={form.enrollmentNumber}
              onChange={(e) => handleFormChange('enrollmentNumber', e.target.value)}
              className="input-base"
              placeholder="e.g. 210905XXX"
            />
          </Field>
        </div>

        {profileMsg && (
          <p className="text-sm text-emerald-400 mt-3">{profileMsg}</p>
        )}

        <button
          onClick={handleProfileSave}
          disabled={profileLoading}
          className="mt-5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
        >
          {profileLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Save Profile
        </button>
      </Section>

      {/* Interests */}
      <Section title="Your Interests" icon={<CalendarDays size={18} className="text-cyan-400" />}>
        <p className="text-xs text-gray-500 mb-4">
          Select your interests to get personalized event and club recommendations.
        </p>
        <div className="flex flex-wrap gap-2 mb-5">
          {INTERESTS.map((interest) => (
            <button
              key={interest}
              onClick={() => toggleInterest(interest)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                selectedInterests.includes(interest)
                  ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30 shadow-sm shadow-violet-500/10'
                  : 'bg-white/[0.04] text-gray-400 border border-white/[0.06] hover:bg-white/[0.07]'
              }`}
            >
              {interest}
            </button>
          ))}
        </div>
        <button
          onClick={handleInterestsSave}
          disabled={profileLoading}
          className="px-6 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm font-medium text-white hover:bg-white/[0.1] transition-all disabled:opacity-50 flex items-center gap-2"
        >
          {profileLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Save Interests
        </button>
      </Section>

      {/* Notification Preferences */}
      <Section title="Notifications" icon={<Bell size={18} className="text-pink-400" />}>
        <div className="space-y-3">
          <ToggleRow
            label="Email Notifications"
            description="Receive notifications via email"
            icon={<Mail size={14} />}
            checked={notifPrefs.email}
            onChange={() => handleNotifToggle('email')}
          />
          <ToggleRow
            label="In-App Notifications"
            description="Show notifications in the app"
            icon={<Smartphone size={14} />}
            checked={notifPrefs.inApp}
            onChange={() => handleNotifToggle('inApp')}
          />
          <ToggleRow
            label="Event Reminders"
            description="Get reminded before events start"
            icon={<Clock size={14} />}
            checked={notifPrefs.eventReminders}
            onChange={() => handleNotifToggle('eventReminders')}
          />
          <ToggleRow
            label="New Event Alerts"
            description="Be notified about new events"
            icon={<CalendarDays size={14} />}
            checked={notifPrefs.newEventAlerts}
            onChange={() => handleNotifToggle('newEventAlerts')}
          />
        </div>
      </Section>

      {/* Change Password */}
      {user?.authProvider === 'local' && (
        <Section title="Change Password" icon={<EyeOff size={18} className="text-amber-400" />}>
          <div className="space-y-4">
            <Field label="Current Password">
              <input
                type={showPw ? 'text' : 'password'}
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="input-base"
              />
            </Field>
            <Field label="New Password">
              <input
                type={showPw ? 'text' : 'password'}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="input-base"
              />
            </Field>
            <Field label="Confirm New Password">
              <input
                type={showPw ? 'text' : 'password'}
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                className="input-base"
              />
            </Field>
            <button
              onClick={() => setShowPw(!showPw)}
              className="text-xs text-gray-500 hover:text-gray-300 flex items-center gap-1"
            >
              {showPw ? <EyeOff size={12} /> : <Eye size={12} />}
              {showPw ? 'Hide' : 'Show'} passwords
            </button>
          </div>

          {pwMsg && <p className="text-sm text-red-400 mt-2">{pwMsg}</p>}

          <button
            onClick={handlePasswordChange}
            disabled={pwLoading || !pwForm.currentPassword || !pwForm.newPassword}
            className="mt-4 px-6 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm font-medium text-amber-400 hover:bg-amber-500/20 transition-all disabled:opacity-40 flex items-center gap-2"
          >
            {pwLoading ? <Loader2 size={14} className="animate-spin" /> : null}
            Change Password
          </button>
        </Section>
      )}

      {/* Danger Zone */}
      <Section title="Danger Zone" icon={<AlertTriangle size={18} className="text-red-400" />} danger>
        <p className="text-sm text-gray-400 mb-4">
          Permanently delete your account and all associated data. This action cannot be undone.
        </p>
        {!showDeleteDialog ? (
          <button
            onClick={() => setShowDeleteDialog(true)}
            className="px-6 py-2.5 rounded-xl bg-red-500/[0.06] border border-red-500/20 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all flex items-center gap-2"
          >
            <Trash2 size={14} /> Delete Account
          </button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-xl bg-red-500/[0.05] border border-red-500/20"
          >
            <p className="text-sm text-gray-300 mb-3">
              Type <strong className="text-red-400">DELETE</strong> to confirm:
            </p>
            <input
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              className="input-base mb-3"
              placeholder="Type DELETE"
            />
            <div className="flex gap-2">
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirm !== 'DELETE' || delLoading}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-red-500/15 text-red-400 hover:bg-red-500/25 transition-all disabled:opacity-40"
              >
                {delLoading ? 'Deleting...' : 'Permanently Delete'}
              </button>
              <button
                onClick={() => { setShowDeleteDialog(false); setDeleteConfirm(''); }}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-white/[0.05] text-gray-300 hover:bg-white/[0.08] transition-all"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </Section>

      {/* Global input styles */}
      <style>{`
        .input-base {
          width: 100%;
          padding: 0.625rem 1rem;
          border-radius: 0.75rem;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.06);
          color: white;
          font-size: 0.875rem;
          outline: none;
          transition: all 0.2s;
        }
        .input-base:focus {
          border-color: rgba(124,58,237,0.4);
          box-shadow: 0 0 0 1px rgba(124,58,237,0.15);
        }
        .input-base::placeholder {
          color: rgba(107,114,128,1);
        }
        select.input-base {
          appearance: none;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

// ─── Sub-components ──────────────────────────────────────────────

const Section = ({ title, icon, danger, children }) => (
  <div className={`p-6 rounded-2xl border ${danger ? 'bg-red-500/[0.02] border-red-500/10' : 'bg-white/[0.02] border-white/[0.06]'}`}>
    <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-5">
      {icon} {title}
    </h3>
    {children}
  </div>
);

const Field = ({ label, required, sub, children }) => (
  <div>
    <div className="flex items-center justify-between mb-1.5">
      <label className="text-xs text-gray-400 font-medium">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {sub && <span className="text-[10px] text-gray-600">{sub}</span>}
    </div>
    {children}
  </div>
);

const ToggleRow = ({ label, description, icon, checked, onChange }) => (
  <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
    <div className="flex items-center gap-3">
      <span className="text-gray-500">{icon}</span>
      <div>
        <p className="text-sm text-white">{label}</p>
        <p className="text-[11px] text-gray-500">{description}</p>
      </div>
    </div>
    <button
      onClick={onChange}
      className={`w-11 h-6 rounded-full transition-all relative ${checked ? 'bg-violet-500' : 'bg-white/[0.08]'}`}
    >
      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all ${checked ? 'left-5' : 'left-0.5'}`} />
    </button>
  </div>
);

export default SettingsSection;

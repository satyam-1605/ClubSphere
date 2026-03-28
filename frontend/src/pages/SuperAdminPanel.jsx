import React, { useState, useCallback, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, BarChart3, LogOut, Menu, X,
  Search, Bell, ChevronLeft, ChevronRight, Shield, UserCheck, UserX,
  TrendingUp, CalendarDays, Eye, AlertTriangle, CheckCircle2, XCircle,
  RefreshCw, ChevronDown, Activity, Trash2, UserCog, Loader2, Edit3, ClipboardList, Settings
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  usePlatformStats, useAdminUsers, useUserActions,
  useAdminClubs, useClubActions, useEventAnalytics, useClubAnalytics
} from '../hooks/useSuperAdmin';
import { formatDate, formatRelativeDate, getCategoryColor, getStatusStyle } from '../utils/helpers';

const SettingsSection = lazy(() => import('../components/dashboard/SettingsSection'));

// ═══════════════════════════════════════════════════════════════
// SIDEBAR
// ═══════════════════════════════════════════════════════════════

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'clubs', label: 'Clubs', icon: Building2 },
  { id: 'registrations', label: 'Registrations', icon: ClipboardList },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'profile', label: 'My Profile', icon: UserCog },
];

const SECTION_TITLES = {
  overview: 'Admin Dashboard',
  users: 'User Management',
  clubs: 'Club Management',
  registrations: 'Registrations',
  analytics: 'Analytics',
  profile: 'My Profile',
};

function AdminSidebar({ activeSection, onSectionChange, mobileOpen, onMobileClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleNavClick = (id) => {
    onSectionChange(id);
    onMobileClose?.();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-6 pt-8 pb-6">
        <Link to="/" className="text-xl font-bold font-clash tracking-wide">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-cyan-400">
            ClubSphere
          </span>
        </Link>
        <p className="text-[10px] text-violet-400/60 mt-1 tracking-widest uppercase">Super Admin</p>
      </div>

      <div className="px-5 pb-6">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-violet-500/20 ring-2 ring-violet-500/30 shrink-0 flex items-center justify-center">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <Shield size={18} className="text-violet-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name || 'Admin'}</p>
            <p className="text-[11px] text-violet-400 truncate">College Admin</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive
                  ? 'bg-violet-500/15 text-violet-400 border border-violet-500/20'
                  : 'text-gray-400 hover:bg-white/[0.04] hover:text-white border border-transparent'
                }`}
            >
              <Icon size={18} />
              <span className="flex-1 text-left">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-3 pb-6 pt-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all border border-transparent hover:border-red-500/20"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block fixed left-0 top-0 bottom-0 w-[260px] bg-[#0A0A0F] border-r border-white/[0.06] z-40">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={onMobileClose}
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-[260px] bg-[#0A0A0F] border-r border-white/[0.06] z-50"
            >
              <button onClick={onMobileClose} className="absolute top-6 right-4 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all">
                <X size={18} />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0A0A0F]/90 backdrop-blur-xl border-t border-white/[0.06] z-40 px-2 py-2">
        <div className="flex items-center justify-around">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg transition-all ${isActive ? 'text-violet-400' : 'text-gray-500'}`}
              >
                <Icon size={20} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// SHARED COMPONENTS
// ═══════════════════════════════════════════════════════════════

const SectionLoader = () => (
  <div className="flex items-center justify-center py-20">
    <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

const StatCard = ({ icon: Icon, label, value, color, bg, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]"
  >
    <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
      <Icon size={18} className={color} />
    </div>
    <p className="text-2xl font-bold text-white">{value ?? '-'}</p>
    <p className="text-xs text-gray-500 mt-0.5">{label}</p>
  </motion.div>
);

const StatusBadge = ({ status }) => {
  const s = getStatusStyle(status);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
};

const RoleBadge = ({ role }) => {
  const styles = {
    college_admin: { bg: 'bg-violet-500/15', text: 'text-violet-400', label: 'Admin' },
    club_admin: { bg: 'bg-cyan-500/15', text: 'text-cyan-400', label: 'Club Admin' },
    student: { bg: 'bg-gray-500/15', text: 'text-gray-400', label: 'Student' },
  };
  const s = styles[role] || styles.student;
  return <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>{s.label}</span>;
};

const Pagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.pages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-4">
      <p className="text-xs text-gray-500">
        Page {pagination.page} of {pagination.pages} ({pagination.total} total)
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => onPageChange(pagination.page - 1)}
          disabled={pagination.page <= 1}
          className="p-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          onClick={() => onPageChange(pagination.page + 1)}
          disabled={pagination.page >= pagination.pages}
          className="p-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

const EmptyState = ({ icon: Icon, title, subtitle }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-4">
      <Icon size={24} className="text-gray-600" />
    </div>
    <p className="text-sm font-medium text-gray-400">{title}</p>
    {subtitle && <p className="text-xs text-gray-600 mt-1">{subtitle}</p>}
  </div>
);

const ConfirmModal = ({ open, title, message, confirmLabel, confirmColor = 'bg-red-500', onConfirm, onCancel }) => (
  <AnimatePresence>
    {open && (
      <>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={onCancel} />
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="bg-[#12121A] border border-white/[0.08] rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
            <p className="text-sm text-gray-400 mb-6">{message}</p>
            <div className="flex gap-3 justify-end">
              <button onClick={onCancel}
                className="px-4 py-2 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm font-medium text-gray-300 hover:bg-white/[0.08] transition-all">
                Cancel
              </button>
              <button onClick={onConfirm}
                className={`px-4 py-2 rounded-xl ${confirmColor} text-white text-sm font-medium hover:opacity-90 transition-opacity`}>
                {confirmLabel}
              </button>
            </div>
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

// ═══════════════════════════════════════════════════════════════
// SECTION: OVERVIEW
// ═══════════════════════════════════════════════════════════════

function OverviewSection() {
  const { stats, isLoading, error, refetch } = usePlatformStats();

  if (isLoading) return <SectionLoader />;
  if (error) return (
    <div className="text-center py-16">
      <p className="text-red-400 text-sm mb-3">{error}</p>
      <button onClick={refetch} className="text-violet-400 text-sm hover:underline">Retry</button>
    </div>
  );
  if (!stats) return null;

  const statCards = [
    { icon: Users, label: 'Total Users', value: stats.users?.total || 0, color: 'text-violet-400', bg: 'bg-violet-500/15' },
    { icon: Building2, label: 'Total Clubs', value: stats.clubs?.total || 0, color: 'text-cyan-400', bg: 'bg-cyan-500/15' },
    { icon: CalendarDays, label: 'Total Events', value: stats.events?.total || 0, color: 'text-pink-400', bg: 'bg-pink-500/15' },
    { icon: TrendingUp, label: 'Registrations', value: stats.registrations?.total || 0, color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
    { icon: Activity, label: 'Upcoming Events', value: stats.events?.upcoming || 0, color: 'text-amber-400', bg: 'bg-amber-500/15' },
    { icon: Shield, label: 'Club Admins', value: stats.users?.clubAdmins || 0, color: 'text-indigo-400', bg: 'bg-indigo-500/15' },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((s, i) => (
          <StatCard key={s.label} {...s} delay={i * 0.06} />
        ))}
      </div>

      {/* Quick Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-3">Club Status</h3>
          <div className="space-y-2">
            {[
              { label: 'Active', value: stats.clubs?.active || 0, color: 'text-emerald-400', dot: 'bg-emerald-500' },
              { label: 'Pending', value: stats.clubs?.pending || 0, color: 'text-yellow-400', dot: 'bg-yellow-500' },
              { label: 'Rejected', value: stats.clubs?.rejected || 0, color: 'text-red-400', dot: 'bg-red-500' },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-gray-400">
                  <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                  {item.label}
                </span>
                <span className={`text-sm font-semibold ${item.color}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-3">User Roles</h3>
          <div className="space-y-2">
            {[
              { label: 'Students', value: stats.users?.students || 0, color: 'text-gray-300' },
              { label: 'Club Admins', value: stats.users?.clubAdmins || 0, color: 'text-cyan-400' },
              { label: 'College Admins', value: stats.users?.collegeAdmins || 0, color: 'text-violet-400' },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-sm text-gray-400">{item.label}</span>
                <span className={`text-sm font-semibold ${item.color}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-3">Recent Users</h3>
          <div className="space-y-2">
            {(stats.users?.recent || []).slice(0, 4).map(u => (
              <div key={u._id} className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-white truncate">{u.name}</p>
                  <p className="text-[11px] text-gray-500 truncate">{u.email}</p>
                </div>
                <RoleBadge role={u.role} />
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-4">Recent Clubs</h3>
          <div className="space-y-3">
            {(stats.clubs?.recent || []).map(c => (
              <div key={c._id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{c.name}</p>
                  <p className="text-[11px] text-gray-500">{c.category} &middot; {formatRelativeDate(c.createdAt)}</p>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
            {(!stats.clubs?.recent || stats.clubs.recent.length === 0) && (
              <p className="text-xs text-gray-600 text-center py-4">No recent clubs</p>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-4">Recent Events</h3>
          <div className="space-y-3">
            {(stats.events?.recent || []).map(e => (
              <div key={e._id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{e.title}</p>
                  <p className="text-[11px] text-gray-500">{e.club?.name || 'N/A'} &middot; {formatDate(e.startDate)}</p>
                </div>
                <StatusBadge status={e.status} />
              </div>
            ))}
            {(!stats.events?.recent || stats.events.recent.length === 0) && (
              <p className="text-xs text-gray-600 text-center py-4">No recent events</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION: USERS
// ═══════════════════════════════════════════════════════════════

function UsersSection() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [actionFeedback, setActionFeedback] = useState(null);

  const { users, pagination, isLoading, error, refetch } = useAdminUsers({
    role: roleFilter, search, page, limit: 15
  });
  const { updateRole, toggleStatus, isLoading: actionLoading } = useUserActions();

  const handleRoleChange = async (userId, newRole) => {
    const result = await updateRole(userId, newRole);
    if (result.success) {
      setActionFeedback({ type: 'success', msg: 'Role updated successfully' });
      refetch();
    } else {
      setActionFeedback({ type: 'error', msg: result.error });
    }
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const handleToggleStatus = async (userId, currentActive) => {
    const result = await toggleStatus(userId, !currentActive);
    if (result.success) {
      setActionFeedback({ type: 'success', msg: `User ${!currentActive ? 'activated' : 'deactivated'}` });
      refetch();
    } else {
      setActionFeedback({ type: 'error', msg: result.error });
    }
    setTimeout(() => setActionFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Feedback Toast */}
      <AnimatePresence>
        {actionFeedback && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className={`p-3 rounded-xl text-sm font-medium flex items-center gap-2 ${
              actionFeedback.type === 'success'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                : 'bg-red-500/15 text-red-400 border border-red-500/20'
            }`}>
            {actionFeedback.type === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            {actionFeedback.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm placeholder-gray-500 outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-all"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm text-white outline-none appearance-none cursor-pointer focus:border-violet-500/40 transition-all"
        >
          <option value="all">All Roles</option>
          <option value="student">Students</option>
          <option value="club_admin">Club Admins</option>
          <option value="college_admin">College Admins</option>
        </select>
        <button onClick={refetch}
          className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.08] transition-all">
          <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Table */}
      {isLoading && users.length === 0 ? <SectionLoader /> : error ? (
        <div className="text-center py-12">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" subtitle="Try adjusting your filters" />
      ) : (
        <div className="space-y-2">
          {/* Header */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 text-xs text-gray-500 font-medium uppercase tracking-wider">
            <div className="col-span-4">User</div>
            <div className="col-span-2">Role</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Joined</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          {/* Rows */}
          {users.map((u, i) => (
            <motion.div key={u._id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-all"
            >
              {/* User Info */}
              <div className="col-span-4 flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full overflow-hidden bg-white/[0.06] ring-1 ring-white/[0.08] shrink-0 flex items-center justify-center">
                  {u.avatarUrl ? (
                    <img src={u.avatarUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold text-gray-400">{u.name?.charAt(0)?.toUpperCase()}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">{u.name}</p>
                  <p className="text-[11px] text-gray-500 truncate">{u.email}</p>
                </div>
              </div>

              {/* Role */}
              <div className="col-span-2">
                <select
                  value={u.role}
                  onChange={(e) => handleRoleChange(u._id, e.target.value)}
                  disabled={actionLoading}
                  className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-white outline-none cursor-pointer focus:border-violet-500/40 transition-all disabled:opacity-50"
                >
                  <option value="student">Student</option>
                  <option value="club_admin">Club Admin</option>
                  <option value="college_admin">College Admin</option>
                </select>
              </div>

              {/* Status */}
              <div className="col-span-2">
                <StatusBadge status={u.isActive ? 'active' : 'inactive'} />
              </div>

              {/* Joined */}
              <div className="col-span-2">
                <p className="text-xs text-gray-500">{formatDate(u.createdAt)}</p>
              </div>

              {/* Actions */}
              <div className="col-span-2 flex justify-end gap-2">
                <button
                  onClick={() => handleToggleStatus(u._id, u.isActive)}
                  disabled={actionLoading}
                  title={u.isActive ? 'Deactivate' : 'Activate'}
                  className={`p-2 rounded-lg border transition-all disabled:opacity-50 ${
                    u.isActive
                      ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                  }`}
                >
                  {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION: CLUBS
// ═══════════════════════════════════════════════════════════════

const CLUB_CATEGORIES = ['technical', 'cultural', 'sports', 'literary', 'social', 'entrepreneurship', 'other'];

function ClubsSection() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [actionFeedback, setActionFeedback] = useState(null);
  const [confirmModal, setConfirmModal] = useState({ open: false, clubId: null, clubName: '', action: '' });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingClub, setEditingClub] = useState(null); // null = create, object = edit
  const [createForm, setCreateForm] = useState({
    name: '', category: 'technical', description: '', president: '',
    contactEmail: '', tags: '', establishedYear: '', instagram: '', linkedin: '', website: '',
    advisorName: '', advisorEmail: '', advisorDept: '',
  });
  const [logoFile, setLogoFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');
  const [presidentSearch, setPresidentSearch] = useState('');
  const [presidentResults, setPresidentResults] = useState([]);
  const [presidentSelected, setPresidentSelected] = useState(null);
  const [searchingUsers, setSearchingUsers] = useState(false);

  const { clubs, pagination, isLoading, error, refetch } = useAdminClubs({
    status: statusFilter, search, page, limit: 15
  });
  const { updateStatus, deleteClub, isLoading: actionLoading } = useClubActions();

  const showFeedback = (type, msg) => {
    setActionFeedback({ type, msg });
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const handleStatusChange = async (clubId, newStatus) => {
    const result = await updateStatus(clubId, newStatus);
    if (result.success) { showFeedback('success', `Club status updated to ${newStatus}`); refetch(); }
    else showFeedback('error', result.error);
  };

  const handleDelete = async () => {
    if (!confirmModal.clubId) return;
    const result = await deleteClub(confirmModal.clubId);
    setConfirmModal({ open: false, clubId: null, clubName: '', action: '' });
    if (result.success) { showFeedback('success', 'Club deleted'); refetch(); }
    else showFeedback('error', result.error);
  };

  // Search users for president selection
  useEffect(() => {
    if (!presidentSearch || presidentSearch.length < 2) { setPresidentResults([]); return; }
    const timeout = setTimeout(async () => {
      setSearchingUsers(true);
      try {
        const { default: api } = await import('../api/axios');
        const res = await api.get(`/admin/users?search=${encodeURIComponent(presidentSearch)}&limit=5`);
        if (res.data?.success) setPresidentResults(res.data.data?.users || []);
      } catch { /* ignore */ }
      finally { setSearchingUsers(false); }
    }, 300);
    return () => clearTimeout(timeout);
  }, [presidentSearch]);

  const selectPresident = (user) => {
    setPresidentSelected(user);
    setCreateForm(p => ({ ...p, president: user._id }));
    setPresidentSearch('');
    setPresidentResults([]);
  };

  const openEditClub = async (club) => {
    setEditingClub(club);
    setCreateForm({
      name: club.name || '',
      category: club.category || 'technical',
      description: club.description || '',
      president: club.president?._id || club.president || '',
      contactEmail: club.contactEmail || '',
      tags: club.tags?.join(', ') || '',
      establishedYear: club.establishedYear || '',
      instagram: club.socialLinks?.instagram || '',
      linkedin: club.socialLinks?.linkedin || '',
      website: club.socialLinks?.website || '',
      advisorName: club.facultyAdvisor?.name || '',
      advisorEmail: club.facultyAdvisor?.email || '',
      advisorDept: club.facultyAdvisor?.department || '',
    });
    if (club.president?.name) {
      setPresidentSelected({ _id: club.president._id || club.president, name: club.president.name, email: club.president.email, avatarUrl: club.president.avatarUrl });
    }
    setLogoPreview(club.logoUrl && club.logoUrl.startsWith('http') ? club.logoUrl : '');
    setBannerPreview(club.bannerUrl && club.bannerUrl.startsWith('http') ? club.bannerUrl : '');
    setLogoFile(null);
    setBannerFile(null);
    setCreateError('');
    setShowCreateModal(true);
  };

  const handleCreateClub = async () => {
    setCreateError('');
    const isEdit = !!editingClub;

    if (!createForm.name || !createForm.category || !createForm.description) {
      setCreateError('Name, category and description are required');
      return;
    }
    if (!isEdit && !createForm.president) {
      setCreateError('President is required for new clubs');
      return;
    }

    setCreateLoading(true);
    try {
      const { default: api } = await import('../api/axios');
      const payload = {
        name: createForm.name,
        category: createForm.category,
        description: createForm.description,
        tags: createForm.tags ? createForm.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      if (!isEdit) payload.president = createForm.president;
      if (createForm.contactEmail) payload.contactEmail = createForm.contactEmail;
      if (createForm.establishedYear) payload.establishedYear = Number(createForm.establishedYear);
      if (createForm.instagram || createForm.linkedin || createForm.website) {
        payload.socialLinks = {};
        if (createForm.instagram) payload.socialLinks.instagram = createForm.instagram;
        if (createForm.linkedin) payload.socialLinks.linkedin = createForm.linkedin;
        if (createForm.website) payload.socialLinks.website = createForm.website;
      }
      if (createForm.advisorName || createForm.advisorEmail) {
        payload.facultyAdvisor = {};
        if (createForm.advisorName) payload.facultyAdvisor.name = createForm.advisorName;
        if (createForm.advisorEmail) payload.facultyAdvisor.email = createForm.advisorEmail;
        if (createForm.advisorDept) payload.facultyAdvisor.department = createForm.advisorDept;
      }

      let res;
      if (isEdit) {
        res = await api.patch(`/clubs/${editingClub._id}`, payload);
      } else {
        res = await api.post('/clubs', payload);
      }

      if (res.data?.success) {
        const clubId = isEdit ? editingClub._id : res.data.data?.club?._id;

        if (clubId && logoFile) {
          const fd = new FormData(); fd.append('image', logoFile);
          await api.post(`/upload/club/${clubId}/logo`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).catch(() => {});
        }
        if (clubId && bannerFile) {
          const fd = new FormData(); fd.append('image', bannerFile);
          await api.post(`/upload/club/${clubId}/banner`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).catch(() => {});
        }

        setShowCreateModal(false);
        setEditingClub(null);
        setCreateForm({ name: '', category: 'technical', description: '', president: '', contactEmail: '', tags: '', establishedYear: '', instagram: '', linkedin: '', website: '', advisorName: '', advisorEmail: '', advisorDept: '' });
        setPresidentSelected(null); setPresidentSearch('');
        setLogoFile(null); setBannerFile(null); setLogoPreview(''); setBannerPreview('');
        showFeedback('success', isEdit ? 'Club updated successfully' : 'Club created successfully');
        refetch();
      } else {
        setCreateError(res.data?.error || (isEdit ? 'Failed to update club' : 'Failed to create club'));
      }
    } catch (err) {
      setCreateError(err.message || 'Failed');
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <ConfirmModal
        open={confirmModal.open}
        title="Delete Club"
        message={`Are you sure you want to permanently delete "${confirmModal.clubName}"? This will remove all associated events, registrations, and data. This action cannot be undone.`}
        confirmLabel="Delete Club"
        onConfirm={handleDelete}
        onCancel={() => setConfirmModal({ open: false, clubId: null, clubName: '', action: '' })}
      />

      <AnimatePresence>
        {actionFeedback && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className={`p-3 rounded-xl text-sm font-medium flex items-center gap-2 ${
              actionFeedback.type === 'success'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                : 'bg-red-500/15 text-red-400 border border-red-500/20'
            }`}>
            {actionFeedback.type === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            {actionFeedback.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Club Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={() => setShowCreateModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="bg-[#12121A] border border-white/[0.08] rounded-2xl p-6 max-w-lg w-full shadow-2xl max-h-[85vh] overflow-y-auto" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
                <h3 className="text-lg font-semibold text-white mb-5">{editingClub ? 'Edit Club' : 'Create New Club'}</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Club Name *</label>
                    <input type="text" value={createForm.name} onChange={(e) => setCreateForm(p => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. CodeArena Club"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 placeholder-gray-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Category *</label>
                    <select value={createForm.category} onChange={(e) => setCreateForm(p => ({ ...p, category: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none appearance-none cursor-pointer focus:border-violet-500/40">
                      {CLUB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Description *</label>
                    <textarea value={createForm.description} onChange={(e) => setCreateForm(p => ({ ...p, description: e.target.value }))}
                      rows={3} placeholder="Brief description of the club..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none resize-none focus:border-violet-500/40 placeholder-gray-500" />
                  </div>
                  {/* Logo & Banner uploads */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Club Logo</label>
                      <div
                        className="relative h-24 rounded-xl border-2 border-dashed border-white/[0.08] cursor-pointer hover:border-violet-500/30 transition-all overflow-hidden flex items-center justify-center bg-white/[0.02]"
                        onClick={() => document.getElementById('create-club-logo')?.click()}
                      >
                        {logoPreview ? (
                          <img src={logoPreview} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <p className="text-[11px] text-gray-500">Click to upload logo</p>
                        )}
                        <input id="create-club-logo" type="file" accept="image/*" className="hidden"
                          onChange={(e) => { const f = e.target.files?.[0]; if (f) { setLogoFile(f); setLogoPreview(URL.createObjectURL(f)); } }} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Club Banner</label>
                      <div
                        className="relative h-24 rounded-xl border-2 border-dashed border-white/[0.08] cursor-pointer hover:border-violet-500/30 transition-all overflow-hidden flex items-center justify-center bg-white/[0.02]"
                        onClick={() => document.getElementById('create-club-banner')?.click()}
                      >
                        {bannerPreview ? (
                          <img src={bannerPreview} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <p className="text-[11px] text-gray-500">Click to upload banner</p>
                        )}
                        <input id="create-club-banner" type="file" accept="image/*" className="hidden"
                          onChange={(e) => { const f = e.target.files?.[0]; if (f) { setBannerFile(f); setBannerPreview(URL.createObjectURL(f)); } }} />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">President *</label>
                    {presidentSelected ? (
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-white/[0.06] flex items-center justify-center shrink-0">
                          {presidentSelected.avatarUrl ? (
                            <img src={presidentSelected.avatarUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-xs font-bold text-gray-400">{presidentSelected.name?.charAt(0)?.toUpperCase()}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{presidentSelected.name}</p>
                          <p className="text-[11px] text-gray-400 truncate">{presidentSelected.email}</p>
                        </div>
                        <button onClick={() => { setPresidentSelected(null); setCreateForm(p => ({ ...p, president: '' })); }}
                          className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all">
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="relative">
                        <input type="text" value={presidentSearch} onChange={(e) => setPresidentSearch(e.target.value)}
                          placeholder="Search by name or email..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 placeholder-gray-500" />
                        {searchingUsers && <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-violet-400 animate-spin" />}
                        {presidentResults.length > 0 && (
                          <div className="absolute top-full mt-1 left-0 right-0 bg-[#14141f] border border-white/[0.08] rounded-xl overflow-hidden shadow-2xl z-50 max-h-48 overflow-y-auto">
                            {presidentResults.map(u => (
                              <button key={u._id} onClick={() => selectPresident(u)}
                                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/[0.04] transition-colors text-left">
                                <div className="w-7 h-7 rounded-full overflow-hidden bg-white/[0.06] flex items-center justify-center shrink-0">
                                  {u.avatarUrl ? <img src={u.avatarUrl} alt="" className="w-full h-full object-cover" /> :
                                    <span className="text-[10px] font-bold text-gray-400">{u.name?.charAt(0)?.toUpperCase()}</span>}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm text-white truncate">{u.name}</p>
                                  <p className="text-[10px] text-gray-500 truncate">{u.email} &middot; {u.role}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Contact Email</label>
                      <input type="email" value={createForm.contactEmail} onChange={(e) => setCreateForm(p => ({ ...p, contactEmail: e.target.value }))}
                        placeholder="club@email.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 placeholder-gray-500" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Established Year</label>
                      <input type="number" value={createForm.establishedYear} onChange={(e) => setCreateForm(p => ({ ...p, establishedYear: e.target.value }))}
                        placeholder="e.g. 2022" min="2000" max="2030"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 placeholder-gray-500" />
                    </div>
                  </div>

                  {/* Social Links */}
                  <div>
                    <label className="block text-xs text-gray-400 mb-2">Social Links</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input type="url" value={createForm.instagram} onChange={(e) => setCreateForm(p => ({ ...p, instagram: e.target.value }))}
                        placeholder="Instagram URL"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 placeholder-gray-500" />
                      <input type="url" value={createForm.linkedin} onChange={(e) => setCreateForm(p => ({ ...p, linkedin: e.target.value }))}
                        placeholder="LinkedIn URL"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 placeholder-gray-500" />
                      <input type="url" value={createForm.website} onChange={(e) => setCreateForm(p => ({ ...p, website: e.target.value }))}
                        placeholder="Website URL"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 placeholder-gray-500" />
                    </div>
                  </div>

                  {/* Faculty Advisor */}
                  <div>
                    <label className="block text-xs text-gray-400 mb-2">Faculty Advisor</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input type="text" value={createForm.advisorName} onChange={(e) => setCreateForm(p => ({ ...p, advisorName: e.target.value }))}
                        placeholder="Advisor name"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 placeholder-gray-500" />
                      <input type="email" value={createForm.advisorEmail} onChange={(e) => setCreateForm(p => ({ ...p, advisorEmail: e.target.value }))}
                        placeholder="Advisor email"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 placeholder-gray-500" />
                      <input type="text" value={createForm.advisorDept} onChange={(e) => setCreateForm(p => ({ ...p, advisorDept: e.target.value }))}
                        placeholder="Department"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 placeholder-gray-500" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Tags (comma separated)</label>
                    <input type="text" value={createForm.tags} onChange={(e) => setCreateForm(p => ({ ...p, tags: e.target.value }))}
                      placeholder="coding, development, hackathon"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm outline-none focus:border-violet-500/40 placeholder-gray-500" />
                  </div>
                </div>
                {createError && <p className="mt-3 text-sm text-red-400">{createError}</p>}
                <div className="flex gap-3 justify-end mt-6">
                  <button onClick={() => { setShowCreateModal(false); setCreateError(''); }}
                    className="px-4 py-2 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm text-gray-300 hover:bg-white/[0.08] transition-all">Cancel</button>
                  <button onClick={handleCreateClub} disabled={createLoading}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity">
                    {createLoading ? (editingClub ? 'Saving...' : 'Creating...') : (editingClub ? 'Save Changes' : 'Create Club')}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search clubs..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white text-sm placeholder-gray-500 outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-all"
          />
        </div>
        <button onClick={() => { setEditingClub(null); setCreateForm({ name: '', category: 'technical', description: '', president: '', contactEmail: '', tags: '', establishedYear: '', instagram: '', linkedin: '', website: '', advisorName: '', advisorEmail: '', advisorDept: '' }); setPresidentSelected(null); setLogoPreview(''); setBannerPreview(''); setLogoFile(null); setBannerFile(null); setCreateError(''); setShowCreateModal(true); }}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap">
          + Create Club
        </button>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm text-white outline-none appearance-none cursor-pointer focus:border-violet-500/40 transition-all"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="suspended">Suspended</option>
        </select>
        <button onClick={refetch}
          className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.08] transition-all">
          <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Club Cards */}
      {isLoading && clubs.length === 0 ? <SectionLoader /> : error ? (
        <div className="text-center py-12"><p className="text-red-400 text-sm">{error}</p></div>
      ) : clubs.length === 0 ? (
        <EmptyState icon={Building2} title="No clubs found" subtitle="Try adjusting your filters" />
      ) : (
        <div className="space-y-3">
          {clubs.map((club, i) => {
            const cat = getCategoryColor(club.category);
            return (
              <motion.div key={club._id}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  {/* Club Info */}
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/[0.06] shrink-0 flex items-center justify-center">
                      {club.logoUrl ? (
                        <img src={club.logoUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Building2 size={20} className="text-gray-500" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link to={`/clubs/${club._id}`} className="text-sm font-semibold text-white hover:text-violet-400 transition-colors truncate">
                          {club.name}
                        </Link>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${cat.bg} ${cat.text}`}>
                          {club.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        President: {club.president?.name || 'N/A'} &middot; {formatRelativeDate(club.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><Users size={13} /> {club.memberCount || 0}</span>
                    <span className="flex items-center gap-1"><CalendarDays size={13} /> {club.eventCount || 0}</span>
                    <span className="flex items-center gap-1"><Eye size={13} /> {club.followerCount || 0}</span>
                  </div>

                  {/* Status + Actions */}
                  <div className="flex items-center gap-3">
                    <select
                      value={club.status}
                      onChange={(e) => handleStatusChange(club._id, e.target.value)}
                      disabled={actionLoading}
                      className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-white outline-none cursor-pointer focus:border-violet-500/40 transition-all disabled:opacity-50"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended</option>
                    </select>

                    <button
                      onClick={() => openEditClub(club)}
                      disabled={actionLoading}
                      title="Edit club"
                      className="p-2 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 hover:bg-violet-500/20 transition-all disabled:opacity-50"
                    >
                      <Edit3 size={14} />
                    </button>

                    <button
                      onClick={() => setConfirmModal({ open: true, clubId: club._id, clubName: club.name, action: 'delete' })}
                      disabled={actionLoading}
                      title="Delete club"
                      className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION: REGISTRATIONS (premium event-wise view)
// ═══════════════════════════════════════════════════════════════

function AdminRegistrationsSection() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [regsLoading, setRegsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [eventSearch, setEventSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');

  useEffect(() => {
    const load = async () => {
      setEventsLoading(true);
      try {
        const { default: api } = await import('../api/axios');
        const res = await api.get('/admin/analytics/events?limit=100');
        if (res.data?.success) setEvents(res.data.data?.events || []);
      } catch { /* */ }
      finally { setEventsLoading(false); }
    };
    load();
  }, []);

  useEffect(() => {
    if (!selectedEventId) { setRegistrations([]); return; }
    const load = async () => {
      setRegsLoading(true);
      try {
        const { default: api } = await import('../api/axios');
        const res = await api.get(`/events/${selectedEventId}/registrations?limit=100`);
        if (res.data?.success) setRegistrations(res.data.data?.registrations || []);
      } catch { /* */ }
      finally { setRegsLoading(false); }
    };
    load();
  }, [selectedEventId]);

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

  const activeRegs = registrations.filter(r => r.status !== 'cancelled');
  const stats = {
    active: activeRegs.length,
    registered: registrations.filter(r => r.status === 'registered').length,
    waitlisted: registrations.filter(r => r.status === 'waitlisted').length,
    cancelled: registrations.filter(r => r.status === 'cancelled').length,
  };

  const selectedEvent = events.find(e => (e.eventId || e._id) === selectedEventId);
  const filteredEvents = events.filter(e => !eventSearch || e.title?.toLowerCase().includes(eventSearch.toLowerCase()));

  // Total across all events
  const totalAllRegs = events.reduce((sum, e) => sum + (e.totalRegistrations || 0) - (e.cancelled || 0), 0);

  return (
    <div className="space-y-6" data-lenis-prevent>
      {/* Header with global stats */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Event Registrations</h2>
          <p className="text-xs text-gray-500 mt-1">View registrations for each event. Select an event to see details.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-2xl font-bold text-white">{totalAllRegs}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Active Registrations</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-violet-400">{events.length}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Events</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-5">
        {/* ───── Event sidebar ───── */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
            <div className="relative mb-3">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type="text" placeholder="Filter events..." value={eventSearch} onChange={(e) => setEventSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white text-xs outline-none focus:border-violet-500/30 placeholder-gray-600" />
            </div>

            {eventsLoading ? (
              <div className="space-y-2">{[0,1,2,3].map(i => <div key={i} className="h-16 rounded-xl bg-white/[0.04] animate-pulse" />)}</div>
            ) : filteredEvents.length === 0 ? (
              <p className="text-xs text-gray-600 text-center py-10">No events found</p>
            ) : (
              <div className="space-y-1.5 max-h-[60vh] overflow-y-auto overscroll-contain bg-[#0A0A0F]" data-lenis-prevent style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(124,58,237,0.2) #0A0A0F' }}>
                {filteredEvents.map(ev => {
                  const evId = ev.eventId || ev._id;
                  const isActive = selectedEventId === evId;
                  const regCount = (ev.totalRegistrations || 0) - (ev.cancelled || 0);
                  const fillPercent = ev.capacity ? Math.min((regCount / ev.capacity) * 100, 100) : 0;
                  return (
                    <button key={evId} onClick={() => setSelectedEventId(evId)}
                      className={`w-full text-left p-3.5 rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'bg-violet-500/[0.08] ring-1 ring-violet-500/20'
                          : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className={`text-[13px] font-semibold truncate ${isActive ? 'text-violet-300' : 'text-gray-200'}`}>{ev.title}</p>
                          <p className="text-[10px] text-gray-500 mt-0.5">{ev.club || 'N/A'}</p>
                        </div>
                        <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${regCount > 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/[0.04] text-gray-500'}`}>
                          {regCount}
                        </span>
                      </div>
                      {ev.capacity && regCount > 0 && (
                        <div className="mt-2.5 h-[3px] rounded-full bg-white/[0.06] overflow-hidden">
                          <div className={`h-full rounded-full ${fillPercent >= 90 ? 'bg-red-400' : fillPercent >= 60 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                            style={{ width: `${fillPercent}%` }} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ───── Registration details ───── */}
        <div className="flex-1 min-w-0">
          {!selectedEventId ? (
            <div className="flex flex-col items-center justify-center py-24 text-center rounded-2xl border border-dashed border-white/[0.06]">
              <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
                <ClipboardList size={24} className="text-gray-600" />
              </div>
              <p className="text-sm text-gray-400 font-medium mb-1">No event selected</p>
              <p className="text-xs text-gray-600">Choose an event from the left to view registrations</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Event header card */}
              {selectedEvent && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-500/[0.06] to-cyan-500/[0.04] border border-violet-500/10">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-white truncate">{selectedEvent.title}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">{selectedEvent.club} &middot; {selectedEvent.type} &middot; {selectedEvent.locationType}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xl font-bold text-white">{stats.active}</p>
                      <p className="text-[10px] text-gray-500">active</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Stat pills */}
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Registered', value: stats.registered, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
                  { label: 'Waitlisted', value: stats.waitlisted, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
                  { label: 'Cancelled', value: stats.cancelled, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
                ].map(s => (
                  <span key={s.label} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${s.bg} ${s.color} border ${s.border}`}>
                    <span className="font-bold">{s.value}</span> {s.label}
                  </span>
                ))}
              </div>

              {/* Search + filter */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="text" placeholder="Search registrants..." value={search} onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white text-xs outline-none focus:border-violet-500/30 placeholder-gray-600" />
                </div>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-xs text-white outline-none appearance-none cursor-pointer">
                  <option value="active">Active</option>
                  <option value="registered">Registered</option>
                  <option value="waitlisted">Waitlisted</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="all">All</option>
                </select>
              </div>

              {/* Registration list */}
              {regsLoading ? (
                <div className="flex justify-center py-16"><Loader2 size={22} className="text-violet-400 animate-spin" /></div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16 rounded-2xl border border-dashed border-white/[0.06]">
                  <ClipboardList size={24} className="mx-auto text-gray-600 mb-2" />
                  <p className="text-sm text-gray-400">No registrations found</p>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/[0.06] overflow-hidden bg-[#0A0A0F]">
                  {/* Table header */}
                  <div className="hidden sm:grid grid-cols-12 gap-3 px-4 py-2.5 bg-white/[0.02] border-b border-white/[0.06] text-[10px] text-gray-500 uppercase tracking-wider font-medium">
                    <div className="col-span-5">Registrant</div>
                    <div className="col-span-2">Department</div>
                    <div className="col-span-2">Team</div>
                    <div className="col-span-3 text-right">Status</div>
                  </div>

                  {/* Rows */}
                  <div className="divide-y divide-white/[0.04]">
                    {filtered.map((reg, i) => (
                      <motion.div key={reg._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.015 }}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-3 items-center px-4 py-3 hover:bg-white/[0.02] transition-colors">
                        {/* User */}
                        <div className="col-span-5 flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-white/[0.06] ring-1 ring-white/[0.08] flex items-center justify-center shrink-0">
                            {reg.user?.avatarUrl ? <img src={reg.user.avatarUrl} alt="" className="w-full h-full object-cover" /> :
                              <span className="text-[10px] font-bold text-gray-400">{reg.user?.name?.charAt(0)?.toUpperCase()}</span>}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">{reg.user?.name || 'Unknown'}</p>
                            <p className="text-[10px] text-gray-500 truncate">{reg.user?.email}</p>
                          </div>
                        </div>
                        {/* Dept */}
                        <div className="col-span-2 hidden sm:block">
                          <p className="text-xs text-gray-400 truncate">{reg.user?.department || '—'}</p>
                        </div>
                        {/* Team */}
                        <div className="col-span-2 hidden sm:block">
                          {reg.teamName ? (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">{reg.teamName}</span>
                          ) : <span className="text-xs text-gray-600">—</span>}
                        </div>
                        {/* Status */}
                        <div className="col-span-3 flex justify-end">
                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-medium ${
                            reg.status === 'registered' ? 'bg-emerald-500/15 text-emerald-400' :
                            reg.status === 'waitlisted' ? 'bg-yellow-500/15 text-yellow-400' :
                            reg.status === 'cancelled' ? 'bg-red-500/15 text-red-400' :
                            'bg-gray-500/15 text-gray-400'
                          }`}>
                            {reg.status}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="px-4 py-2.5 bg-white/[0.02] border-t border-white/[0.06] text-[10px] text-gray-500">
                    Showing {filtered.length} of {registrations.length} registrations
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION: ANALYTICS
// ═══════════════════════════════════════════════════════════════

function AnalyticsSection() {
  const [tab, setTab] = useState('events');
  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex gap-2">
        {[
          { id: 'events', label: 'Event Analytics' },
          { id: 'clubs', label: 'Club Analytics' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === t.id
                ? 'bg-violet-500/15 text-violet-400 border border-violet-500/20'
                : 'bg-white/[0.04] text-gray-400 border border-white/[0.06] hover:bg-white/[0.06] hover:text-white'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'events' ? <EventAnalyticsTab /> : <ClubAnalyticsTab />}
    </div>
  );
}

function EventAnalyticsTab() {
  const { data, isLoading, error } = useEventAnalytics({ limit: 50 });

  if (isLoading) return <SectionLoader />;
  if (error) return <div className="text-center py-12"><p className="text-red-400 text-sm">{error}</p></div>;
  if (!data) return null;

  const { summary, events = [] } = data;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={CalendarDays} label="Total Events" value={summary?.totalEvents || 0} color="text-pink-400" bg="bg-pink-500/15" />
        <StatCard icon={Users} label="Total Registrations" value={summary?.totalRegistrations || 0} color="text-cyan-400" bg="bg-cyan-500/15" delay={0.06} />
        <StatCard icon={TrendingUp} label="Total Views" value={summary?.mostPopularEvents?.reduce((s, e) => s + (e.registrations || 0), 0) || 0} color="text-amber-400" bg="bg-amber-500/15" delay={0.12} />
      </div>

      {/* Most Popular */}
      {summary?.mostPopularEvents?.length > 0 && (
        <div className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-4">Most Popular Events</h3>
          <div className="space-y-2">
            {summary.mostPopularEvents.map((e, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">{e.title}</p>
                  <p className="text-[11px] text-gray-500">{e.club}</p>
                </div>
                <span className="text-cyan-400 text-xs font-medium">{e.registrations} regs</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Events by Type */}
      {summary?.eventsByType && Object.keys(summary.eventsByType).length > 0 && (
        <div className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-4">Events by Type</h3>
          <div className="flex flex-wrap gap-3">
            {Object.entries(summary.eventsByType).map(([type, count]) => (
              <div key={type} className="px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                <p className="text-xs text-gray-400 capitalize">{type}</p>
                <p className="text-lg font-bold text-white">{count}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Events Table */}
      {events.length > 0 && (
        <div className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-4">All Events</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-gray-500 uppercase tracking-wider border-b border-white/[0.06]">
                  <th className="pb-3 pr-4">Event</th>
                  <th className="pb-3 pr-4">Club</th>
                  <th className="pb-3 pr-4">Type</th>
                  <th className="pb-3 pr-4">Registrations</th>
                  <th className="pb-3">Views</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {events.map((e) => (
                  <tr key={e.eventId} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4 text-white font-medium max-w-[200px] truncate">{e.title}</td>
                    <td className="py-3 pr-4 text-gray-400">{e.club || '-'}</td>
                    <td className="py-3 pr-4 text-gray-400 capitalize">{e.type || '-'}</td>
                    <td className="py-3 pr-4 text-cyan-400">{e.totalRegistrations}</td>
                    <td className="py-3 text-gray-400">{e.views}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function ClubAnalyticsTab() {
  const [sortBy, setSortBy] = useState('followerCount');
  const { data, isLoading, error } = useClubAnalytics({ sortBy });

  if (isLoading) return <SectionLoader />;
  if (error) return <div className="text-center py-12"><p className="text-red-400 text-sm">{error}</p></div>;
  if (!data) return null;

  const { summary, clubs = [] } = data;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Building2} label="Total Clubs" value={summary?.totalClubs || 0} color="text-violet-400" bg="bg-violet-500/15" />
        <StatCard icon={Users} label="Total Members" value={summary?.totalMembers || 0} color="text-cyan-400" bg="bg-cyan-500/15" delay={0.06} />
        <StatCard icon={CalendarDays} label="Total Events" value={summary?.totalEvents || 0} color="text-pink-400" bg="bg-pink-500/15" delay={0.12} />
        <StatCard icon={TrendingUp} label="Avg Engagement" value={`${summary?.averageEngagement || 0}%`} color="text-emerald-400" bg="bg-emerald-500/15" delay={0.18} />
      </div>

      {/* Clubs by Category */}
      {summary?.clubsByCategory && Object.keys(summary.clubsByCategory).length > 0 && (
        <div className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-4">Clubs by Category</h3>
          <div className="flex flex-wrap gap-3">
            {Object.entries(summary.clubsByCategory).map(([cat, count]) => {
              const c = getCategoryColor(cat);
              return (
                <div key={cat} className={`px-4 py-2.5 rounded-xl border ${c.bg} ${c.border}`}>
                  <p className={`text-xs capitalize ${c.text}`}>{cat}</p>
                  <p className="text-lg font-bold text-white">{count}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Clubs */}
      {summary?.topClubs?.length > 0 && (
        <div className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-4">Top Clubs</h3>
          <div className="space-y-2">
            {summary.topClubs.map((c, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <p className="text-sm font-medium text-white">{c.name}</p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-gray-400">{c.followers} followers</span>
                  <span className="text-cyan-400">{c.events} events</span>
                  <span className="text-emerald-400">{c.engagement}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Club Table */}
      {clubs.length > 0 && (
        <div className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">All Clubs</h3>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white outline-none cursor-pointer focus:border-violet-500/40 transition-all"
            >
              <option value="followerCount">By Followers</option>
              <option value="eventCount">By Events</option>
              <option value="engagementRate">By Engagement</option>
              <option value="newest">Newest</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-gray-500 uppercase tracking-wider border-b border-white/[0.06]">
                  <th className="pb-3 pr-4">Club</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Members</th>
                  <th className="pb-3 pr-4">Events</th>
                  <th className="pb-3 pr-4">Followers</th>
                  <th className="pb-3">Engagement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {clubs.map((c) => (
                  <tr key={c.clubId} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4">
                      <p className="text-white font-medium truncate max-w-[180px]">{c.name}</p>
                      <p className="text-[11px] text-gray-500">{c.presidentName || '-'}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${getCategoryColor(c.category).bg} ${getCategoryColor(c.category).text}`}>
                        {c.category}
                      </span>
                    </td>
                    <td className="py-3 pr-4"><StatusBadge status={c.status} /></td>
                    <td className="py-3 pr-4 text-gray-400">{c.memberCount}</td>
                    <td className="py-3 pr-4 text-cyan-400">{c.totalEvents}</td>
                    <td className="py-3 pr-4 text-gray-400">{c.followerCount}</td>
                    <td className="py-3 text-emerald-400">{c.engagementRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════

export default function SuperAdminPanel() {
  const [activeSection, setActiveSection] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const renderSection = () => {
    switch (activeSection) {
      case 'overview': return <OverviewSection />;
      case 'users': return <UsersSection />;
      case 'clubs': return <ClubsSection />;
      case 'registrations': return <AdminRegistrationsSection />;
      case 'analytics': return <AnalyticsSection />;
      case 'profile': return <SettingsSection />;
      default: return <OverviewSection />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white">
      {/* Grain */}
      <div
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
      />

      <AdminSidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      {/* Main Content */}
      <div className="lg:ml-[260px] min-h-screen pb-24 lg:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#0A0A0F]/80 backdrop-blur-xl border-b border-white/[0.06]">
          <div className="flex items-center gap-4 px-4 sm:px-8 py-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all"
            >
              <Menu size={20} />
            </button>

            <h1 className="text-lg font-semibold text-white font-clash flex-1">
              {SECTION_TITLES[activeSection] || 'Admin'}
            </h1>

            <button
              onClick={() => navigate('/search')}
              className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all"
            >
              <Search size={16} />
            </button>

            <button
              onClick={() => navigate('/notifications')}
              className="relative p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all"
            >
              <Bell size={16} />
            </button>

            <div
              className="w-9 h-9 rounded-full overflow-hidden bg-violet-500/20 ring-2 ring-violet-500/20 cursor-pointer flex items-center justify-center"
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <Shield size={16} className="text-violet-400" />
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="px-4 sm:px-8 py-6">
          <Suspense fallback={<SectionLoader />}>
            {renderSection()}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

// ==================== PLATFORM STATS ====================

export function usePlatformStats() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/analytics/platform');
      if (res.data?.success) setStats(res.data.data);
      else setError(res.data?.error || 'Failed to fetch stats');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);
  return { stats, isLoading, error, refetch: fetch };
}

// ==================== ALL USERS ====================

export function useAdminUsers({ role = '', search = '', page = 1, limit = 20 } = {}) {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async (pageNum = 1) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (role && role !== 'all') params.set('role', role);
      if (search) params.set('search', search);
      params.set('page', String(pageNum));
      params.set('limit', String(limit));

      const res = await api.get(`/admin/users?${params.toString()}`);
      if (res.data?.success) {
        setUsers(res.data.data?.users || []);
        setPagination(res.data.data?.pagination || { page: pageNum, limit, total: 0, pages: 0 });
      } else {
        setError(res.data?.error || 'Failed to fetch users');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [role, search, limit]);

  useEffect(() => { fetchUsers(page); }, [fetchUsers, page]);

  return { users, pagination, isLoading, error, refetch: () => fetchUsers(page) };
}

// ==================== USER ACTIONS ====================

export function useUserActions() {
  const [isLoading, setIsLoading] = useState(false);

  const updateRole = useCallback(async (userId, role) => {
    setIsLoading(true);
    try {
      const res = await api.patch(`/admin/users/${userId}/role`, { role });
      if (res.data?.success) return { success: true, user: res.data.data?.user };
      return { success: false, error: res.data?.error || 'Failed to update role' };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const toggleStatus = useCallback(async (userId, isActive) => {
    setIsLoading(true);
    try {
      const res = await api.patch(`/admin/users/${userId}/status`, { isActive });
      if (res.data?.success) return { success: true, user: res.data.data?.user };
      return { success: false, error: res.data?.error || 'Failed to update status' };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { updateRole, toggleStatus, isLoading };
}

// ==================== ALL CLUBS ====================

export function useAdminClubs({ status = '', search = '', page = 1, limit = 20 } = {}) {
  const [clubs, setClubs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchClubs = useCallback(async (pageNum = 1) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (status && status !== 'all') params.set('status', status);
      if (search) params.set('search', search);
      params.set('page', String(pageNum));
      params.set('limit', String(limit));

      const res = await api.get(`/admin/clubs?${params.toString()}`);
      if (res.data?.success) {
        setClubs(res.data.data?.clubs || []);
        setPagination(res.data.data?.pagination || { page: pageNum, limit, total: 0, pages: 0 });
      } else {
        setError(res.data?.error || 'Failed to fetch clubs');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [status, search, limit]);

  useEffect(() => { fetchClubs(page); }, [fetchClubs, page]);

  return { clubs, pagination, isLoading, error, refetch: () => fetchClubs(page) };
}

// ==================== CLUB ACTIONS ====================

export function useClubActions() {
  const [isLoading, setIsLoading] = useState(false);

  const updateStatus = useCallback(async (clubId, status, reason = '') => {
    setIsLoading(true);
    try {
      const res = await api.patch(`/admin/clubs/${clubId}/status`, { status, reason });
      if (res.data?.success) return { success: true, club: res.data.data?.club };
      return { success: false, error: res.data?.error || 'Failed to update status' };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteClub = useCallback(async (clubId) => {
    setIsLoading(true);
    try {
      const res = await api.delete(`/admin/clubs/${clubId}`, { data: { confirmation: 'DELETE' } });
      if (res.data?.success) return { success: true };
      return { success: false, error: res.data?.error || 'Failed to delete club' };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { updateStatus, deleteClub, isLoading };
}

// ==================== EVENT ANALYTICS ====================

export function useEventAnalytics({ page = 1, limit = 20 } = {}) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get(`/admin/analytics/events?page=${page}&limit=${limit}`);
      if (res.data?.success) setData(res.data.data);
      else setError(res.data?.error || 'Failed to fetch event analytics');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [page, limit]);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, isLoading, error, refetch: fetch };
}

// ==================== CLUB ANALYTICS ====================

export function useClubAnalytics({ sortBy = 'followerCount' } = {}) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get(`/admin/analytics/clubs?sortBy=${sortBy}`);
      if (res.data?.success) setData(res.data.data);
      else setError(res.data?.error || 'Failed to fetch club analytics');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [sortBy]);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, isLoading, error, refetch: fetch };
}

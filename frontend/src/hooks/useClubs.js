import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/axios';

/**
 * Hook for fetching club listing with pagination, search, and filters
 */
export function useClubs({ category = '', search = '', sort = 'followers', page = 1, limit = 12 } = {}) {
  const [clubs, setClubs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const currentPage = useRef(1);

  const fetchClubs = useCallback(async (pageNum = 1, append = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.append('category', category);
      if (search && search.trim()) params.append('search', search.trim());
      if (sort) params.append('sort', sort);
      params.append('page', String(pageNum));
      params.append('limit', String(limit));

      const response = await api.get(`/clubs?${params.toString()}`);

      if (response.data?.success) {
        const res = response.data;
        const newClubs = res.data?.clubs || res.data?.items || [];
        const pag = {
          page: res.page || pageNum,
          limit,
          total: res.total || res.count || newClubs.length,
          pages: res.pages || Math.ceil((res.total || newClubs.length) / limit) || 1,
        };

        setClubs(prev => append ? [...prev, ...newClubs] : newClubs);
        setPagination(pag);
        currentPage.current = pageNum;
      } else {
        setError(response.data?.error || 'Failed to fetch clubs');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch clubs');
    } finally {
      setIsLoading(false);
    }
  }, [category, search, sort, limit]);

  useEffect(() => {
    currentPage.current = 1;
    fetchClubs(1, false);
  }, [fetchClubs]);

  const loadMore = useCallback(() => {
    if (currentPage.current < pagination.pages) {
      fetchClubs(currentPage.current + 1, true);
    }
  }, [fetchClubs, pagination.pages]);

  const hasMore = currentPage.current < pagination.pages;

  return { clubs, pagination, isLoading, error, loadMore, hasMore, refetch: () => fetchClubs(1, false) };
}

/**
 * Hook for fetching a single club's details
 */
export function useClubDetail(clubId) {
  const [club, setClub] = useState(null);
  const [meta, setMeta] = useState({ isFollowing: false, isMember: false, memberRole: null });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchClub = useCallback(async () => {
    if (!clubId) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get(`/clubs/${clubId}`);
      if (response.data?.success) {
        const d = response.data.data;
        setClub(d?.club || d);
        setMeta({
          isFollowing: !!d?.isFollowing,
          isMember: !!d?.isMember,
          memberRole: d?.memberRole || null,
        });
      } else {
        setError(response.data?.error || 'Club not found');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch club');
    } finally {
      setIsLoading(false);
    }
  }, [clubId]);

  useEffect(() => {
    fetchClub();
  }, [fetchClub]);

  return { club, meta, isLoading, error, refetch: fetchClub, setClub };
}

/**
 * Hook for fetching club events
 */
export function useClubEvents(clubId, status = 'published') {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEvents = useCallback(async () => {
    if (!clubId) return;
    setIsLoading(true);
    try {
      const response = await api.get(`/clubs/${clubId}/events?status=${status}`);
      if (response.data?.success) {
        setEvents(response.data.data?.events || response.data.data?.items || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [clubId, status]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return { events, isLoading, error, refetch: fetchEvents };
}

/**
 * Hook for fetching club members
 */
export function useClubMembers(clubId) {
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMembers = useCallback(async () => {
    if (!clubId) return;
    setIsLoading(true);
    try {
      const response = await api.get(`/clubs/${clubId}/members`);
      if (response.data?.success) {
        setMembers(response.data.data?.members || response.data.data?.items || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [clubId]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  return { members, isLoading, error, refetch: fetchMembers };
}

/**
 * Hook for fetching club announcements
 */
export function useClubAnnouncements(clubId) {
  const [announcements, setAnnouncements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnnouncements = useCallback(async () => {
    if (!clubId) return;
    setIsLoading(true);
    try {
      const response = await api.get(`/clubs/${clubId}/announcements`);
      if (response.data?.success) {
        setAnnouncements(response.data.data?.announcements || response.data.data?.items || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [clubId]);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  return { announcements, isLoading, error, refetch: fetchAnnouncements };
}

/**
 * Hook for follow/unfollow club
 */
export function useFollowClub() {
  const [isLoading, setIsLoading] = useState(false);

  const toggleFollow = useCallback(async (clubId) => {
    setIsLoading(true);
    try {
      const response = await api.post(`/clubs/${clubId}/follow`);
      if (response.data?.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { toggleFollow, isLoading };
}

/**
 * Hook for join/leave club
 */
export function useJoinClub() {
  const [isLoading, setIsLoading] = useState(false);

  const joinClub = useCallback(async (clubId) => {
    setIsLoading(true);
    try {
      const response = await api.post(`/clubs/${clubId}/join`);
      if (response.data?.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const leaveClub = useCallback(async (clubId) => {
    setIsLoading(true);
    try {
      const response = await api.post(`/clubs/${clubId}/leave`);
      if (response.data?.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { joinClub, leaveClub, isLoading };
}

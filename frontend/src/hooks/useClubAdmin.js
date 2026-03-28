import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

/**
 * Hook for fetching admin club details
 */
export function useClubAdmin(clubId) {
  const [club, setClub] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchClub = useCallback(async () => {
    if (!clubId) return;
    setIsLoading(true);
    try {
      const res = await api.get(`/clubs/${clubId}`);
      if (res.data?.success) setClub(res.data.data?.club || res.data.data);
      else setError(res.data?.error);
    } catch (err) { setError(err.message); }
    finally { setIsLoading(false); }
  }, [clubId]);

  useEffect(() => { fetchClub(); }, [fetchClub]);
  return { club, isLoading, error, refetch: fetchClub, setClub };
}

/**
 * Hook for club's events (all statuses)
 */
export function useAdminEvents(clubId) {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    if (!clubId) return;
    setIsLoading(true);
    try {
      const res = await api.get(`/clubs/${clubId}/events`);
      if (res.data?.success) setEvents(res.data.data?.events || res.data.data?.items || []);
    } catch { /* ignore */ }
    finally { setIsLoading(false); }
  }, [clubId]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);
  return { events, isLoading, refetch: fetchEvents };
}

/**
 * Hook for creating an event
 */
export function useCreateEvent() {
  const [isLoading, setIsLoading] = useState(false);
  const create = useCallback(async (data) => {
    setIsLoading(true);
    try {
      const res = await api.post('/events', data);
      if (res.data?.success) return { success: true, data: res.data.data };
      return { success: false, error: res.data?.error };
    } catch (err) { return { success: false, error: err.message }; }
    finally { setIsLoading(false); }
  }, []);

  const uploadPoster = useCallback(async (eventId, file) => {
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await api.post(`/upload/event/${eventId}/poster`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res.data?.success) return { success: true, data: res.data.data };
      return { success: false, error: res.data?.error };
    } catch (err) { return { success: false, error: err.message }; }
  }, []);

  return { create, uploadPoster, isLoading };
}

/**
 * Hook for updating an event
 */
export function useUpdateEvent() {
  const [isLoading, setIsLoading] = useState(false);
  const update = useCallback(async (eventId, data) => {
    setIsLoading(true);
    try {
      const res = await api.patch(`/events/${eventId}`, data);
      if (res.data?.success) return { success: true, data: res.data.data };
      return { success: false, error: res.data?.error };
    } catch (err) { return { success: false, error: err.message }; }
    finally { setIsLoading(false); }
  }, []);

  const publish = useCallback(async (eventId) => {
    try {
      const res = await api.patch(`/events/${eventId}/publish`);
      return { success: res.data?.success };
    } catch (err) { return { success: false, error: err.message }; }
  }, []);

  const deleteEvent = useCallback(async (eventId) => {
    try {
      const res = await api.delete(`/events/${eventId}`);
      return { success: res.data?.success };
    } catch (err) { return { success: false, error: err.message }; }
  }, []);

  return { update, publish, deleteEvent, isLoading };
}

/**
 * Hook for club members management
 */
export function useAdminMembers(clubId) {
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMembers = useCallback(async () => {
    if (!clubId) return;
    setIsLoading(true);
    try {
      const res = await api.get(`/clubs/${clubId}/members`);
      if (res.data?.success) setMembers(res.data.data?.members || res.data.data?.items || []);
    } catch { /* ignore */ }
    finally { setIsLoading(false); }
  }, [clubId]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  const updateRole = useCallback(async (memberId, role) => {
    try {
      const res = await api.patch(`/clubs/${clubId}/members/${memberId}/role`, { role });
      if (res.data?.success) { fetchMembers(); return { success: true }; }
      return { success: false, error: res.data?.error };
    } catch (err) { return { success: false, error: err.message }; }
  }, [clubId, fetchMembers]);

  const removeMember = useCallback(async (memberId) => {
    try {
      const res = await api.delete(`/clubs/${clubId}/members/${memberId}`);
      if (res.data?.success) { fetchMembers(); return { success: true }; }
      return { success: false, error: res.data?.error };
    } catch (err) { return { success: false, error: err.message }; }
  }, [clubId, fetchMembers]);

  const approveMembership = useCallback(async (memberId, action) => {
    try {
      const res = await api.patch(`/clubs/${clubId}/members/${memberId}/approve`, { action });
      if (res.data?.success) { fetchMembers(); return { success: true }; }
      return { success: false, error: res.data?.error };
    } catch (err) { return { success: false, error: err.message }; }
  }, [clubId, fetchMembers]);

  return { members, isLoading, refetch: fetchMembers, updateRole, removeMember, approveMembership };
}

/**
 * Hook for event registrations
 */
export function useEventRegistrations(eventId) {
  const [registrations, setRegistrations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchRegistrations = useCallback(async () => {
    if (!eventId) return;
    setIsLoading(true);
    try {
      const res = await api.get(`/events/${eventId}/registrations`);
      if (res.data?.success) setRegistrations(res.data.data?.registrations || res.data.data?.items || []);
    } catch { /* ignore */ }
    finally { setIsLoading(false); }
  }, [eventId]);

  useEffect(() => { fetchRegistrations(); }, [fetchRegistrations]);

  return { registrations, isLoading, refetch: fetchRegistrations };
}

/**
 * Hook for club announcements management
 */
export function useAdminAnnouncements(clubId) {
  const [announcements, setAnnouncements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnnouncements = useCallback(async () => {
    if (!clubId) return;
    setIsLoading(true);
    try {
      const res = await api.get(`/clubs/${clubId}/announcements`);
      if (res.data?.success) setAnnouncements(res.data.data?.announcements || res.data.data?.items || []);
    } catch { /* ignore */ }
    finally { setIsLoading(false); }
  }, [clubId]);

  useEffect(() => { fetchAnnouncements(); }, [fetchAnnouncements]);

  const createAnnouncement = useCallback(async (data) => {
    try {
      const res = await api.post(`/clubs/${clubId}/announcements`, data);
      if (res.data?.success) { fetchAnnouncements(); return { success: true }; }
      return { success: false, error: res.data?.error };
    } catch (err) { return { success: false, error: err.message }; }
  }, [clubId, fetchAnnouncements]);

  const deleteAnnouncement = useCallback(async (announcementId) => {
    try {
      const res = await api.delete(`/clubs/${clubId}/announcements/${announcementId}`);
      if (res.data?.success) { fetchAnnouncements(); return { success: true }; }
      return { success: false, error: res.data?.error };
    } catch (err) { return { success: false, error: err.message }; }
  }, [clubId, fetchAnnouncements]);

  return { announcements, isLoading, refetch: fetchAnnouncements, createAnnouncement, deleteAnnouncement };
}

/**
 * Hook for AI description generation
 */
export function useGenerateDescription() {
  const [isLoading, setIsLoading] = useState(false);
  const generate = useCallback(async ({ title, type, category, tags, clubName }) => {
    setIsLoading(true);
    try {
      // Backend expects: { title, type, keywords, clubName, additionalDetails }
      const res = await api.post('/ai/generate-description', {
        title,
        type: type || 'event',
        keywords: tags || [],
        clubName: clubName || '',
        additionalDetails: category || '',
      });
      if (res.data?.success) return { success: true, description: res.data.data?.description };
      return { success: false, error: res.data?.error };
    } catch (err) { return { success: false, error: err.message }; }
    finally { setIsLoading(false); }
  }, []);
  return { generate, isLoading };
}

/**
 * Hook for updating club settings
 */
export function useUpdateClub() {
  const [isLoading, setIsLoading] = useState(false);

  const updateClub = useCallback(async (clubId, data) => {
    setIsLoading(true);
    try {
      const res = await api.patch(`/clubs/${clubId}`, data);
      if (res.data?.success) return { success: true, data: res.data.data };
      return { success: false, error: res.data?.error };
    } catch (err) { return { success: false, error: err.message }; }
    finally { setIsLoading(false); }
  }, []);

  const uploadLogo = useCallback(async (clubId, file) => {
    const fd = new FormData(); fd.append('image', file);
    try {
      const res = await api.post(`/upload/club/${clubId}/logo`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res.data?.success) return { success: true, data: res.data.data };
      return { success: false };
    } catch (err) { return { success: false, error: err.message }; }
  }, []);

  const uploadBanner = useCallback(async (clubId, file) => {
    const fd = new FormData(); fd.append('image', file);
    try {
      const res = await api.post(`/upload/club/${clubId}/banner`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res.data?.success) return { success: true, data: res.data.data };
      return { success: false };
    } catch (err) { return { success: false, error: err.message }; }
  }, []);

  return { updateClub, uploadLogo, uploadBanner, isLoading };
}

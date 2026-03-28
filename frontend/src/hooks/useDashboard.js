import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/axios';

/**
 * Hook for fetching user's registrations
 */
export function useMyRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRegistrations = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/registrations/me');
      if (response.data?.success) {
        setRegistrations(response.data.data?.registrations || response.data.data?.items || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  const upcoming = registrations.filter(
    r => r.status === 'registered' && r.event?.startDate && new Date(r.event.startDate) > new Date()
  );
  const past = registrations.filter(
    r => r.status === 'attended' || r.status === 'no_show' ||
      (r.status === 'registered' && r.event?.startDate && new Date(r.event.startDate) <= new Date())
  );
  const waitlisted = registrations.filter(r => r.status === 'waitlisted');
  const cancelled = registrations.filter(r => r.status === 'cancelled');

  return { registrations, upcoming, past, waitlisted, cancelled, isLoading, error, refetch: fetchRegistrations };
}

/**
 * Hook for AI recommendations (events + clubs)
 */
export function useRecommendations(userInterests = []) {
  const [recEvents, setRecEvents] = useState([]);
  const [recClubs, setRecClubs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const isColdStart = !userInterests || userInterests.length === 0;

  const fetchRecommendations = useCallback(async () => {
    setIsLoading(true);
    try {
      const [eventsRes, clubsRes] = await Promise.all([
        api.get('/ai/events'),
        api.get('/ai/clubs'),
      ]);
      if (eventsRes.data?.success) {
        const evData = eventsRes.data.data;
        setRecEvents(Array.isArray(evData) ? evData : evData?.recommendations || evData?.events || []);
      }
      if (clubsRes.data?.success) {
        const clData = clubsRes.data.data;
        setRecClubs(Array.isArray(clData) ? clData : clData?.recommendations || clData?.clubs || []);
      }
    } catch {
      // silently fail — recommendations are non-critical
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  return { recEvents, recClubs, isLoading, isColdStart, refetch: fetchRecommendations };
}

/**
 * Hook for user's clubs (member + following)
 */
export function useMyClubs() {
  const [memberClubs, setMemberClubs] = useState([]);
  const [followingClubs, setFollowingClubs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchClubs = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/user/profile');
      if (res.data?.success) {
        const user = res.data.data?.user || res.data.data;

        // Fetch full club details for managed clubs
        const managedIds = (user.clubsManaged || []).map(c => typeof c === 'string' ? c : c._id || c);
        const managedResults = await Promise.all(
          managedIds.map(async (id) => {
            try {
              const r = await api.get(`/clubs/${id}`);
              return r.data?.data?.club || null;
            } catch { return null; }
          })
        );
        setMemberClubs(managedResults.filter(Boolean));

        // Fetch full club details for following clubs
        const followingIds = (user.clubsFollowing || []).map(f => {
          const id = f.club || f._id || f;
          return typeof id === 'string' ? id : id._id || id;
        });
        const followingResults = await Promise.all(
          followingIds.map(async (id) => {
            try {
              const r = await api.get(`/clubs/${id}`);
              return r.data?.data?.club || null;
            } catch { return null; }
          })
        );
        setFollowingClubs(followingResults.filter(Boolean));
      }
    } catch { /* ignore */ }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetchClubs(); }, [fetchClubs]);

  return { memberClubs, followingClubs, isLoading, refetch: fetchClubs };
}

/**
 * Hook for profile update
 */
export function useProfileUpdate() {
  const [isLoading, setIsLoading] = useState(false);

  const updateProfile = useCallback(async (data) => {
    setIsLoading(true);
    try {
      const response = await api.patch('/user/profile', data);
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

  const uploadAvatar = useCallback(async (file) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const response = await api.post('/upload/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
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

  return { updateProfile, uploadAvatar, isLoading };
}

/**
 * Hook for changing password
 */
export function useChangePassword() {
  const [isLoading, setIsLoading] = useState(false);

  const changePassword = useCallback(async ({ currentPassword, newPassword }) => {
    setIsLoading(true);
    try {
      const response = await api.post('/user/change-password', { currentPassword, newPassword });
      if (response.data?.success) {
        return { success: true };
      }
      return { success: false, error: response.data?.error };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { changePassword, isLoading };
}

/**
 * Hook for deleting account
 */
export function useDeleteAccount() {
  const [isLoading, setIsLoading] = useState(false);

  const deleteAccount = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.delete('/user/account');
      if (response.data?.success) {
        return { success: true };
      }
      return { success: false, error: response.data?.error };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { deleteAccount, isLoading };
}

/**
 * Hook for sending verification email
 */
export function useSendVerification() {
  const [isLoading, setIsLoading] = useState(false);

  const sendVerification = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.post('/user/send-verification');
      if (response.data?.success) return { success: true, message: response.data.message };
      return { success: false, error: response.data?.error };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { sendVerification, isLoading };
}

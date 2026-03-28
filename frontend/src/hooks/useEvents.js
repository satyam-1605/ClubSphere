import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/axios';

/**
 * Hook for fetching event listing with pagination, filters, and upcoming/past toggle
 */
export function useEvents({ mode = 'upcoming', type = '', category = '', search = '', locationType = '', page = 1, limit = 12 } = {}) {
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const currentPage = useRef(1);

  const fetchEvents = useCallback(async (pageNum = 1, append = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (type && type !== 'all') params.append('type', type);
      if (category && category !== 'all') params.append('category', category);
      if (search) params.append('search', search);
      if (locationType && locationType !== 'all') params.append('locationType', locationType);
      params.append('page', pageNum);
      params.append('limit', limit);

      const endpoint = mode === 'past' ? '/events/past' : mode === 'ongoing' ? '/events/ongoing' : '/events/upcoming';
      const response = await api.get(`${endpoint}?${params.toString()}`);

      if (response.data?.success) {
        const data = response.data.data;
        const newEvents = data?.events || data?.items || [];
        const pag = {
          page: response.data.page || pageNum,
          limit,
          total: response.data.total || newEvents.length,
          pages: response.data.pages || 1,
        };

        setEvents(prev => append ? [...prev, ...newEvents] : newEvents);
        setPagination(pag);
        currentPage.current = pageNum;
      } else {
        setError(response.data?.error || 'Failed to fetch events');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch events');
    } finally {
      setIsLoading(false);
    }
  }, [mode, type, category, search, locationType, limit]);

  useEffect(() => {
    currentPage.current = 1;
    fetchEvents(1, false);
  }, [fetchEvents]);

  const loadMore = useCallback(() => {
    if (currentPage.current < pagination.pages) {
      fetchEvents(currentPage.current + 1, true);
    }
  }, [fetchEvents, pagination.pages]);

  const hasMore = currentPage.current < pagination.pages;

  return { events, pagination, isLoading, error, loadMore, hasMore, refetch: () => fetchEvents(1, false) };
}

/**
 * Hook for fetching a single event's details
 */
export function useEventDetail(eventId) {
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEvent = useCallback(async () => {
    if (!eventId) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get(`/events/${eventId}`);
      if (response.data?.success) {
        setEvent(response.data.data?.event || response.data.data);
      } else {
        setError(response.data?.error || 'Event not found');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch event');
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  return { event, isLoading, error, refetch: fetchEvent, setEvent };
}

/**
 * Hook for checking user's registration status for an event
 */
export function useRegistrationStatus(eventId) {
  const [registration, setRegistration] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkStatus = useCallback(async () => {
    if (!eventId) return;
    setIsLoading(true);
    try {
      const response = await api.get('/registrations/me');
      if (response.data?.success) {
        const regs = response.data.data?.registrations || response.data.data?.items || [];
        const myReg = regs.find(
          (r) => (r.event?._id === eventId || r.event === eventId)
        );
        setRegistration(myReg || null);
      }
    } catch {
      // Not registered or error — leave as null
      setRegistration(null);
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  return { registration, isLoading, refetch: checkStatus, setRegistration };
}

/**
 * Hook for registering / cancelling registration for an event
 */
export function useRegister() {
  const [isLoading, setIsLoading] = useState(false);

  const register = useCallback(async (eventId, body = {}) => {
    setIsLoading(true);
    try {
      const response = await api.post(`/events/${eventId}/register`, body);
      if (response.data?.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error || 'Registration failed' };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cancel = useCallback(async (eventId) => {
    setIsLoading(true);
    try {
      const response = await api.patch(`/events/${eventId}/cancel`);
      if (response.data?.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error || 'Cancellation failed' };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { register, cancel, isLoading };
}

/**
 * Hook for submitting event feedback
 */
export function useSubmitFeedback() {
  const [isLoading, setIsLoading] = useState(false);

  const submitFeedback = useCallback(async (regId, { rating, comment }) => {
    setIsLoading(true);
    try {
      const response = await api.post(`/registrations/${regId}/feedback`, { rating, comment });
      if (response.data?.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data?.error || 'Feedback submission failed' };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { submitFeedback, isLoading };
}

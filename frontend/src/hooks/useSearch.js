import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

/**
 * Hook for searching clubs
 */
export function useSearchClubs() {
  const [clubs, setClubs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState(null);

  const search = useCallback(async (params = {}) => {
    setIsLoading(true);
    try {
      const res = await api.get('/clubs', { params: { limit: 12, ...params } });
      if (res.data?.success) {
        setClubs(res.data.data?.clubs || res.data.data?.items || []);
        setPagination(res.data.data?.pagination || null);
      }
    } catch { setClubs([]); }
    finally { setIsLoading(false); }
  }, []);

  return { clubs, isLoading, pagination, search };
}

/**
 * Hook for searching events
 */
export function useSearchEvents() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState(null);

  const search = useCallback(async (params = {}) => {
    setIsLoading(true);
    try {
      const res = await api.get('/events', { params: { limit: 12, ...params } });
      if (res.data?.success) {
        setEvents(res.data.data?.events || res.data.data?.items || []);
        setPagination(res.data.data?.pagination || null);
      }
    } catch { setEvents([]); }
    finally { setIsLoading(false); }
  }, []);

  return { events, isLoading, pagination, search };
}

/**
 * Hook for trending events
 */
export function useTrending() {
  const [trending, setTrending] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/ai/trending');
        if (res.data?.success) setTrending(res.data.data?.trending || res.data.data?.events || []);
      } catch { /* ignore */ }
      finally { setIsLoading(false); }
    })();
  }, []);

  return { trending, isLoading };
}

/**
 * Hook for AI chatbot
 */
export function useAIChat() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(async (question) => {
    const userMsg = { role: 'user', content: question, id: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await api.post('/ai/chat', { question });
      const answer = res.data?.data?.answer || res.data?.data?.response || 'Sorry, I could not process that.';
      setMessages(prev => [...prev, { role: 'assistant', content: answer, id: Date.now() + 1 }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Something went wrong. Please try again.', id: Date.now() + 1 }]);
    }
    finally { setIsLoading(false); }
  }, []);

  const clearChat = useCallback(() => setMessages([]), []);

  return { messages, isLoading, sendMessage, clearChat };
}

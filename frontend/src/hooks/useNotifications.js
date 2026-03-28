import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/axios';

/**
 * Hook for fetching unread notification count with polling
 */
export function useUnreadCount(enabled = true, pollInterval = 60000) {
  const [count, setCount] = useState(0);
  const intervalRef = useRef(null);

  const fetchCount = useCallback(async () => {
    if (!enabled) return;
    try {
      const response = await api.get('/notifications/unread-count');
      if (response.data?.success) {
        setCount(response.data.data?.unreadCount || 0);
      }
    } catch {
      // silently fail
    }
  }, [enabled]);

  useEffect(() => {
    fetchCount();

    if (enabled && pollInterval > 0) {
      intervalRef.current = setInterval(fetchCount, pollInterval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchCount, enabled, pollInterval]);

  return { count, refetch: fetchCount };
}

/**
 * Hook for fetching notifications list with pagination
 */
export function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchNotifications = useCallback(async (pageNum = 1, append = false) => {
    setIsLoading(true);
    try {
      const res = await api.get('/notifications/me', { params: { page: pageNum, limit: 20 } });
      if (res.data?.success) {
        const items = res.data.data?.notifications || res.data.data?.items || [];
        const paginationTotal = res.data.total || items.length;
        const paginationPages = res.data.pages || 1;
        setNotifications(prev => append ? [...prev, ...items] : items);
        setTotal(paginationTotal);
        setHasMore(pageNum < paginationPages);
        setPage(pageNum);
      }
    } catch { /* ignore */ }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetchNotifications(1); }, [fetchNotifications]);

  const loadMore = () => { if (hasMore) fetchNotifications(page + 1, true); };

  const markAsRead = useCallback(async (notifId) => {
    try {
      await api.patch(`/notifications/${notifId}/read`);
      setNotifications(prev => prev.map(n => n._id === notifId ? { ...n, isRead: true, readAt: new Date().toISOString() } : n));
      return { success: true };
    } catch { return { success: false }; }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true, readAt: new Date().toISOString() })));
      return { success: true };
    } catch { return { success: false }; }
  }, []);

  const deleteNotification = useCallback(async (notifId) => {
    try {
      await api.delete(`/notifications/${notifId}`);
      setNotifications(prev => prev.filter(n => n._id !== notifId));
      setTotal(prev => prev - 1);
      return { success: true };
    } catch { return { success: false }; }
  }, []);

  return {
    notifications, isLoading, total, hasMore, page,
    loadMore, markAsRead, markAllAsRead, deleteNotification,
    refetch: () => fetchNotifications(1),
  };
}

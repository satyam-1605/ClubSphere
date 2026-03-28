import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate, Navigate, useLocation } from 'react-router-dom';
import api from '../api/axios';

export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Cache helpers
const CACHE_KEY = 'clubsphere_user';
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

const getCachedUser = () => {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { user, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp > CACHE_TTL) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }
    return user;
  } catch { return null; }
};

const setCachedUser = (user) => {
  try {
    if (user) sessionStorage.setItem(CACHE_KEY, JSON.stringify({ user, timestamp: Date.now() }));
    else sessionStorage.removeItem(CACHE_KEY);
  } catch { /* ignore */ }
};

export const AuthProvider = ({ children }) => {
  const cached = getCachedUser();
  const [user, setUser] = useState(cached);
  const [isLoading, setIsLoading] = useState(!cached);
  const [isAuthenticated, setIsAuthenticated] = useState(!!cached);

  const navigate = useNavigate();

  const checkAuth = async (force = false) => {
    // Skip on auth pages
    const authPages = ['/login', '/register',
      '/forgot-password', '/reset-password', '/verify-email'];
    const isAuthPage = authPages.some(page =>
      window.location.pathname.startsWith(page));

    if (isAuthPage) {
      setIsLoading(false);
      return;
    }

    // Use cache if available and not forced
    if (!force && cached) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const response = await api.get('/user/profile');

      if (response && response.data && response.data.success) {
        const userData = response.data.data?.user || response.data.user;
        setUser(userData);
        setIsAuthenticated(true);
        setCachedUser(userData);
      } else {
        setUser(null);
        setIsAuthenticated(false);
        setCachedUser(null);
      }
    } catch (error) {
      setUser(null);
      setIsAuthenticated(false);
      setCachedUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    setCachedUser(userData);
  };

  const logout = async () => {
    try {
      await api.post('/user/logout');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      setCachedUser(null);
      navigate('/login');
    }
  };

  const updateUser = (updatedData) => {
    setUser((prevUser) => {
      const updated = { ...prevUser, ...updatedData };
      setCachedUser(updated);
      return updated;
    });
  };

  const isStudent = user?.role === 'student';
  const isClubAdmin = user?.role === 'club_admin';
  const isCollegeAdmin = user?.role === 'college_admin';

  const value = {
    user,
    isLoading,
    isAuthenticated,
    checkAuth,
    login,
    logout,
    updateUser,
    isStudent,
    isClubAdmin,
    isCollegeAdmin
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="w-16 h-16 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      const { status } = error.response;

      if (status === 401) {
        // Clear cached auth state — ProtectedRoute handles the redirect
        sessionStorage.removeItem('clubsphere_user');
      }

      // Return error.response so components can read { success: false, error: "..." }
      return error.response;
    }

    // Fallback for network errors or if no response is available
    return { data: { success: false, error: error.message || 'Network Error' } };
  }
);

export default api;

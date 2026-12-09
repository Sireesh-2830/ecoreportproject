import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true, // Send cookies if available
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach JWT token from localStorage if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('eco_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth and network errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Network / connectivity error (server unreachable)
    if (!error.response) {
      error.message = 'Unable to connect to the Eco Report server. Please verify your connection or check if the backend service is running.';
      return Promise.reject(error);
    }

    // 401 Unauthorized - session expired
    if (error.response.status === 401) {
      const isAuthRoute = window.location.pathname.startsWith('/login') || window.location.pathname.startsWith('/register');
      if (!isAuthRoute && localStorage.getItem('eco_token')) {
        localStorage.removeItem('eco_token');
        localStorage.removeItem('eco_user');
        window.location.href = '/login?expired=true';
      }
    }

    return Promise.reject(error);
  }
);

export default api;

import axios from 'axios';

/**
 * Axios client instance for BuildIQ Backend API
 * Automatically points to FastAPI backend on port 8000 (configurable via VITE_API_BASE_URL)
 */
const apiHost =
  typeof window !== 'undefined' && window.location.hostname
    ? window.location.hostname
    : 'localhost';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || `http://${apiHost}:8000/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor: add auth token or custom headers if needed in the future
api.interceptors.request.use(
  (config) => {
    // Helpful debugging in development
    return config;
  },
  (error) => {
    console.error('[API Request Error]:', error);
    return Promise.reject(error);
  }
);

// Response interceptor: standard error handling and formatting
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorDetails = {
      message: error.response?.data?.detail || error.message || 'An unexpected error occurred',
      status: error.response?.status,
      data: error.response?.data,
    };
    console.error('[API Response Error]:', errorDetails);
    return Promise.reject(errorDetails);
  }
);

export default api;

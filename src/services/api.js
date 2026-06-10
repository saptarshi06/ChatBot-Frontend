/**
 * API Service – handles all HTTP requests to the backend.
 * Uses axios with request/response interceptors for authentication.
 * Base URL and endpoints are environment-agnostic (set via Vite proxy or env vars).
 */

import axios from 'axios'

// Create axios instance with default configuration
const api = axios.create({
  baseURL: '/api',           // All requests start with /api (proxied to backend in dev)
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000,            // 30 second timeout for long AI responses
})

/**
 * Request interceptor – automatically adds authentication token
 * to every outgoing request if it exists in sessionStorage.
 */
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

/**
 * Response interceptor – handles global errors (e.g., 401 unauthorized).
 * Could trigger logout on token expiration if needed.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized – token expired or invalid
    if (error.response?.status === 401) {
      // Clear session and redirect to login
      sessionStorage.removeItem('user')
      sessionStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Authentication API endpoints
export const authAPI = {
  /**
   * Login user with email and password
   * @param {string} email - User's email
   * @param {string} password - User's password
   * @returns {Promise} - Axios promise with user data and token
   */
  login: (email, password) => api.post('/auth/login', { email, password }),
  
  /**
   * Register a new user
   * @param {string} username - Desired username
   * @param {string} email - User's email
   * @param {string} password - User's password
   * @returns {Promise} - Axios promise with user data and token
   */
  signup: (username, email, password) => api.post('/auth/signup', { username, email, password }),
}

// Chat API endpoints
export const chatAPI = {
  /**
   * Send a message to the AI assistant
   * @param {string} message - User's message content
   * @returns {Promise} - Axios promise with { reply: string }
   */
  sendMessage: (message) => api.post('/chat', { message }),
  
  /**
   * Optional: Get chat history for the current user (if backend supports)
   * @returns {Promise} - Axios promise with conversation history
   */
  getHistory: () => api.get('/chat/history'),
  
  /**
   * Optional: Clear/delete conversation history
   * @returns {Promise} - Axios promise
   */
  clearHistory: () => api.delete('/chat/history'),
}

// Default export for convenience
export default api
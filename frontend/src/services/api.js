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
  // timeout: 30000,            // 30 second timeout for most requests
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
  // Prefer network calls to the backend mock server; fall back to in-memory mock only on network failure
  login: async (email, password) => {
    try {
      return await api.post('/auth/login', { email, password })
    } catch (err) {
      // If there's no response (network error), try the in-memory mock
      if (!err.response && typeof window !== 'undefined' && window.__mockAuth) {
        const users = window.__mockAuth.users || {}
        const user = users[email]
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            if (user && user.password === password) {
              const { id, username, email: userEmail } = user
              resolve({ data: { user: { id, username, email: userEmail }, token: 'mock-token' } })
            } else {
              reject({ response: { status: 401, data: { message: 'Invalid email or password' } } })
            }
          }, 300)
        })
      }
      throw err
    }
  },

  signup: async (username, email, password) => {
    try {
      return await api.post('/auth/signup', { username, email, password })
    } catch (err) {
      if (!err.response && typeof window !== 'undefined' && window.__mockAuth) {
        const users = window.__mockAuth.users || {}
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            if (users[email]) {
              reject({ response: { status: 400, data: { message: 'Email already registered' } } })
              return
            }
            const id = Date.now().toString()
            users[email] = { id, username, email, password }
            window.__mockAuth.users = users
            resolve({ data: { user: { id, username, email }, token: 'mock-token' } })
          }, 300)
        })
      }
      throw err
    }
  },

  /**
   * Forgot password – try network first, fallback to in-memory
   */
  forgotPassword: async (email) => {
    try {
      return await api.post('/auth/forgot', { email })
    } catch (err) {
      if (!err.response && typeof window !== 'undefined' && window.__mockAuth) {
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            const users = window.__mockAuth.users || {}
            if (users[email]) {
              resolve({ data: { message: 'Reset link sent' } })
            } else {
              reject({ response: { status: 404, data: { message: 'Email not found' } } })
            }
          }, 200)
        })
      }
      throw err
    }
  },
}

// Chat API endpoints
export const chatAPI = {
  /**
   * Send a message to the AI assistant
   * Timeout set to 350 seconds (5:50 min) to allow for 5-minute LLM processing + modal flow
   * @param {string} message - User's message content
   * @returns {Promise} - Axios promise with { reply: string }
   */
  sendMessage: (message, conversationId, email) => api.post('/chat', { message, conversationId, email }, { timeout: 350000 }),
  
  /**
   * Optional: Get chat history for the current user (if backend supports)
   * @returns {Promise} - Axios promise with conversation history
   */
  getHistory: (email) => api.get('/chat/history', { params: { email } }),
  
  /**
   * Optional: Clear/delete conversation history
   * @returns {Promise} - Axios promise
   */
  clearHistory: () => api.delete('/chat/history'),
  saveHistory: (email, conversationId, messages) => api.post('/chat/history', { email, conversationId, messages }),
}

// Default export for convenience
export default api
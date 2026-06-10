/**
 * Authentication Context – manages user state, login, signup, and logout.
 * Persists user data and token in sessionStorage (tab-specific).
 * Makes API calls to backend endpoints.
 */

import { createContext, useState, useContext, useEffect } from 'react'
import { authAPI } from '../services/api'

// Create the context object
const AuthContext = createContext()

/**
 * AuthProvider component – wraps the app and provides auth state to children.
 */
export const AuthProvider = ({ children }) => {
  // User state – stores user object (id, email, username) or null
  const [user, setUser] = useState(null)
  
  // Loading state – true while checking sessionStorage on initial load
  const [loading, setLoading] = useState(true)

  // On component mount, check sessionStorage for existing user session
  useEffect(() => {
    const storedUser = sessionStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  /**
   * Login function – calls API, stores user and token on success.
   * @param {string} email - User's email
   * @param {string} password - User's password
   * @returns {Promise<object>} - User data
   */
  const login = async (email, password) => {
    const response = await authAPI.login(email, password)
    const { user: userData, token } = response.data
    
    // Update state
    setUser(userData)
    
    // Persist to sessionStorage (cleared when tab is closed)
    sessionStorage.setItem('user', JSON.stringify(userData))
    sessionStorage.setItem('token', token)
    
    return userData
  }

  /**
   * Signup function – calls API, stores user and token on success.
   * @param {string} username - Desired username
   * @param {string} email - User's email
   * @param {string} password - User's password
   * @returns {Promise<object>} - User data
   */
  const signup = async (username, email, password) => {
    const response = await authAPI.signup(username, email, password)
    const { user: userData, token } = response.data
    
    // Update state
    setUser(userData)
    
    // Persist to sessionStorage
    sessionStorage.setItem('user', JSON.stringify(userData))
    sessionStorage.setItem('token', token)
    
    return userData
  }

  /**
   * Logout function – clears user state and removes sessionStorage items.
   */
  const logout = () => {
    setUser(null)
    sessionStorage.removeItem('user')
    sessionStorage.removeItem('token')
  }

  // Provide auth values to children components
  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Custom hook to use auth context in any component.
 * @returns {object} - Auth context value
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
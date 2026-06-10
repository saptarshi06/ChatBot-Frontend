/**
 * Login Component – Renders the login form and handles authentication.
 * Collects email/password, calls authAPI, and stores user session on success.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  // Form field states
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  
  // Get login function from auth context
  const { login } = useAuth()
  
  // Navigate to chat page after successful login
  const navigate = useNavigate()

  /**
   * Handle form submission
   * @param {Event} e - Form submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')  // Clear previous errors
    
    try {
      // Call login from AuthContext (which uses authAPI)
      await login(email, password)
      // Redirect to chat page on success
      navigate('/chat')
    } catch (err) {
      // Display error message from backend or generic fallback
      const errorMsg = err.response?.data?.message || 'Login failed. Please check your credentials.'
      setError(errorMsg)
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Login to ChatUI</h2>
        
        {/* Show error message if any */}
        {error && <div className="error">{error}</div>}
        
        {/* Email input */}
        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
        
        {/* Password input */}
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />
        {/* Forgot password link appears ONLY after a wrong password attempt */}
        {error && (
          <div className="forgot-password-link">
            <a href="/forgot-password">Forgot password?</a>
          </div>
        )}
        {/* Submit button */}
        <button type="submit">Login</button>
        
        {/* Link to signup page */}
        <p>
          Don't have an account? <a href="/signup">Sign up</a>
        </p>
      </form>
    </div>
  )
}
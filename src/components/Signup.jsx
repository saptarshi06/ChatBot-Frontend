/**
 * Signup Component – Renders the registration form and handles new user creation.
 * Collects username, email, password, calls authAPI, and stores user session on success.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  // Form field states
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  
  // Get signup function from auth context
  const { signup } = useAuth()
  
  // Navigate to chat page after successful signup
  const navigate = useNavigate()

  /**
   * Handle form submission
   * @param {Event} e - Form submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    // Validate password confirmation
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    
    // Validate password length (basic client-side check)
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    
    try {
      // Call signup from AuthContext (which uses authAPI)
      await signup(username, email, password)
      // Redirect to chat page on success
      navigate('/chat')
    } catch (err) {
      // Display error message from backend or generic fallback
      const errorMsg = err.response?.data?.message || 'Signup failed. Please try again.'
      setError(errorMsg)
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Create an Account</h2>
        
        {/* Show error message if any */}
        {error && <div className="error">{error}</div>}
        
        {/* Username input */}
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
        />
        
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
          placeholder="Password (min. 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
        />
        
        {/* Confirm password input */}
        <input
          type="password"
          placeholder="Confirm password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          autoComplete="off"
        />
        
        {/* Submit button */}
        <button type="submit">Sign Up</button>
        
        {/* Link to login page */}
        <p>
          Already have an account? <a href="/login">Login</a>
        </p>
      </form>
    </div>
  )
}
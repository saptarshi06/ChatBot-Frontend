/**
 * Navbar Component – Displays application header, user information,
 * and logout button. Always visible on the chat page.
 */

import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Navbar() {
  // Get current user and logout function from auth context
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  /**
   * Handle logout – clears session and redirects to login page
   */
  const handleLogout = () => {
    logout()          // Clears user state and sessionStorage
    navigate('/login') // Redirect to login page
  }

  return (
    <nav className="navbar">
      {/* Logo / App name */}
      <div className="logo">
        <span data-i18n="appName">CopilotBroker ChatUI</span>
      </div>
      
      {/* Right side – user info and logout button */}
      <div className="user-info">
        <span className="user-email">
          {user?.username || user?.email || 'User'}
        </span>
        <button data-i18n="chatLogout" onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </nav>
  )
}
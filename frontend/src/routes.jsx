/**
 * Route configuration for the application.
 * Defines public (login/signup) and protected (chat) routes.
 * Redirects based on authentication status.
 */

import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import ChatPage from './pages/ChatPage'
import ForgotPassword from './components/ForgotPassword'

/**
 * ProtectedRoute wrapper – only allows access if user is authenticated.
 * If not authenticated, redirects to login page.
 */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  
  // Show loading indicator while checking authentication status
  if (loading) {
    return <div className="loading">Loading...</div>
  }
  
  // Redirect to login if no user, otherwise render the protected page
  return user ? children : <Navigate to="/login" replace />
}

/**
 * GuestRoute wrapper – only allows access if user is NOT authenticated.
 * If already authenticated, redirects to chat page.
 * Used for login and signup pages.
 */
function GuestRoute({ children }) {
  const { user } = useAuth()
  
  // Redirect to chat if already logged in, otherwise render public page
  return !user ? children : <Navigate to="/chat" replace />
}

/**
 * Main routes component – defines all application routes.
 */
export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes - only accessible when NOT logged in */}
      <Route 
        path="/login" 
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        } 
      />
      <Route 
        path="/forgot-password" 
        element={
          <GuestRoute>
            <ForgotPassword />
          </GuestRoute>} 
      />
      <Route 
        path="/signup" 
        element={
          <GuestRoute>
            <SignupPage />
          </GuestRoute>
        } 
      />
      
      {/* Protected route - requires authentication */}
      <Route 
        path="/chat" 
        element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        } 
      />
      
      {/* Catch-all redirect – send authenticated users to chat, others to login */}
      <Route path="*" element={<Navigate to="/chat" replace />} />
    </Routes>
  )
}
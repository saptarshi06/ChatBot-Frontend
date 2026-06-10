/**
 * Entry point of the React application.
 * Renders the root App component into the DOM.
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
// Global styles (optional, can be created later)
import './index.css'
import { TranslationProvider } from './context/TranslationContext';

// Get the root DOM element (defined in index.html)
const rootElement = document.getElementById('root')

// Seed a simple in-memory mock auth store for local testing (email/password)
if (typeof window !== 'undefined') {
  window.__mockAuth = window.__mockAuth || {}
  window.__mockAuth.users = window.__mockAuth.users || {
    'test@example.com': {
      id: '1',
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    }
  }
}

// Create a React root and render the App component
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TranslationProvider>
      <App />
    </TranslationProvider>
  </React.StrictMode>
);
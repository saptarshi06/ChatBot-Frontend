/**
 * Entry point of the React application.
 * Renders the root App component into the DOM.
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
// Global styles (optional, can be created later)
import './index.css'

// Get the root DOM element (defined in index.html)
const rootElement = document.getElementById('root')

// Create a React root and render the App component
ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
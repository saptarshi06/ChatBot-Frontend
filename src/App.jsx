/**
 * Root component of the application.
 * Sets up routing and global context providers.
 */

import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ChatProvider } from './context/ChatContext'
import AppRoutes from './routes'

function App() {
  return (
    // BrowserRouter enables client-side routing
    <BrowserRouter>
      {/* AuthProvider manages user authentication state */}
      <AuthProvider>
        {/* ChatProvider manages chat messages and API calls */}
        <ChatProvider>
          {/* AppRoutes defines all routes and protected/guest guards */}
          <AppRoutes />
        </ChatProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
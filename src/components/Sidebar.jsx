/**
 * Sidebar Component – Displays conversation management panel.
 * Shows new chat button, conversation list, and user profile.
 * Currently supports single conversation with clear functionality.
 */

import { useChat } from '../context/ChatContext'
import { useAuth } from '../context/AuthContext'

export default function Sidebar() {
  // Get chat functions and state
  const { clearChat, newConversation, messages, currentConversationId } = useChat()
  
  // Get current user for profile display
  const { user } = useAuth()

  /**
   * Handle new chat button click
   * Creates a fresh conversation
   */
  const handleNewChat = () => {
    newConversation()
  }

  return (
    <aside className="sidebar">
      {/* New Chat Button */}
      <button className="new-chat-btn" onClick={handleNewChat}>
        + New Chat
      </button>
      
      {/* Conversations List – currently showing current session */}
      <div className="conversations">
        <div className="conversations-header">
          <span>Recent Conversations</span>
        </div>
        
        {/* Demo conversation item – active state */}
        <div className={`conversation-item ${currentConversationId ? '' : 'active'}`}>
          {messages.length > 0 
            ? messages[0]?.content?.substring(0, 30) + '...' 
            : 'New conversation'}
        </div>
        
        {/* Future enhancement: dynamic list of saved conversations */}
        <div className="conversation-item disabled">
          (More conversations coming soon)
        </div>
      </div>
      
      {/* User Profile Section */}
      <div className="user-profile">
        <div className="avatar">
          {/* Display first letter of username or email */}
          {user?.username?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
        </div>
        <div className="user-details">
          <span className="user-name">{user?.username || user?.email?.split('@')[0] || 'User'}</span>
          <span className="user-status">Online</span>
        </div>
      </div>
    </aside>
  )
}
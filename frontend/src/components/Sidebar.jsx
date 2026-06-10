/**
 * Sidebar Component – Displays conversation management panel.
 * Shows new chat button, conversation list, and user profile.
 * Currently supports single conversation with clear functionality.
 */

import { useState } from 'react'
import { useChat } from '../context/ChatContext'
import { useAuth } from '../context/AuthContext'

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  // Get chat functions and state
  const { clearChat, newConversation, messages, currentConversationId, conversations, selectConversation } = useChat()
  
  // Get current user for profile display and logout
  const { user, logout } = useAuth()

  /**
   * Handle new chat button click
   * Creates a fresh conversation
   */
  const handleNewChat = () => {
    newConversation()
  }

  const toggleCollapsed = () => setCollapsed(v => !v)

  if (collapsed) {
    return (
      <aside className="sidebar collapsed">
        <button className="collapse-btn expand" onClick={toggleCollapsed} aria-label="Expand sidebar">›</button>
      </aside>
    )
  }

  return (
    <aside className="sidebar">
      {/* Top bar with title and collapse button */}
      <div className="sidebar-header">
        <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Chat History</span>
        <button className="collapse-btn" onClick={toggleCollapsed} aria-label="Collapse sidebar">‹</button>
      </div>

      {/* New Chat Button */}
      <button data-i18n="sidebarNewChat" className="new-chat-btn" onClick={handleNewChat}>
        + New Chat
      </button>
      
      {/* Conversations List – currently showing current session */}
      <div className="conversations">
        <div className="conversations-header">
          <span data-i18n="sidebarRecent">Recent Conversations</span>
        </div>
        {/* Render saved conversations for the current user */}
        {conversations && conversations.length > 0 ? (
          conversations.map((conv) => {
            const title = conv.title || ((conv.messages && conv.messages[0] && conv.messages[0].content) ? conv.messages[0].content.substring(0, 40) : 'New conversation')
            const display = title.length > 40 ? title.substring(0,40) + '...' : title
            return (
              <div key={conv.id} className={`conversation-item ${conv.id === currentConversationId ? 'active' : ''}`} onClick={() => selectConversation(conv.id)}>
                {display}
              </div>
            )
          })
        ) : (
          <div className={`conversation-item ${currentConversationId ? '' : 'active'}`}>
            {messages.length > 0 
              ? messages[0]?.content?.substring(0, 30) + '...' 
              : (<span data-i18n="sidebarNewConversation">New conversation</span>)}
          </div>
        )}
        
        {/* Future enhancement: dynamic list of saved conversations */}
        <div className="conversation-item disabled" data-i18n="sidebarMoreComing">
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
          <span className="user-status" data-i18n="sidebarOnline">Online</span>
        </div>
        <div>
          <button className="logout-btn" onClick={() => logout && logout()}>Logout</button>
        </div>
      </div>
    </aside>
  )
}
/**
 * ChatPage – Main chat interface page.
 * Combines navigation bar, conversation sidebar, and chat window.
 * Applies all required styles for the chat layout.
 */

import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import ChatWindow from '../components/ChatWindow'
import '../styles/chat.css'
import '../styles/sidebar.css'
import { usePageTranslation } from '../hooks/usePageTranslation'

export default function ChatPage() {
  usePageTranslation()
  return (
    <div className="chat-page">
      {/* Top navigation bar with user info and logout button */}
      <Navbar />
      
      {/* Main layout: sidebar (left) + chat window (right) */}
      <div className="chat-layout">
        <Sidebar />
        <ChatWindow />
      </div>
    </div>
  )
}
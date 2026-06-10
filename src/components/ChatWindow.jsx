/**
 * ChatWindow Component – Main chat interface.
 * Displays message history, handles user input, and sends messages.
 * Auto-scrolls to bottom when new messages arrive.
 */

import { useState, useRef, useEffect } from 'react'
import { useChat } from '../context/ChatContext'
import Message from './Message'

export default function ChatWindow() {
  // Get chat state and functions from context
  const { messages, isLoading, sendMessage } = useChat()
  
  // Local state for input field
  const [input, setInput] = useState('')
  
  // Ref for auto-scrolling to latest message
  const messagesEndRef = useRef(null)

  /**
   * Auto-scroll to bottom whenever messages change
   */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  /**
   * Handle form submission – send message and clear input
   * @param {Event} e - Form submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    
    await sendMessage(input)
    setInput('')  // Clear input after sending
  }

  return (
    <div className="chat-window">
      {/* Messages Container */}
      <div className="messages-container">
        {/* Welcome message when no messages exist */}
        {messages.length === 0 && (
          <div className="welcome-message">
            <h3>Welcome to ChatUI</h3>
            <p>Ask me anything! I'm here to help.</p>
          </div>
        )}
        
        {/* Render all messages */}
        {messages.map((msg, index) => (
          <Message 
            key={index}           // Using index is fine for static order; add msg.id later if needed
            role={msg.role}
            content={msg.content}
            timestamp={msg.timestamp}
          />
        ))}
        
        {/* Typing indicator while waiting for AI response */}
        {isLoading && (
          <div className="typing-indicator">
            <span>🤖</span> AI is thinking...
          </div>
        )}
        
        {/* Invisible anchor for auto-scroll */}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Message Input Form */}
      <form className="message-input-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isLoading ? "Waiting for response..." : "Type your message..."}
          disabled={isLoading}
          autoComplete="off"
        />
        <button type="submit" disabled={isLoading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  )
}
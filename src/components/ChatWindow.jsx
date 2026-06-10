/**
 * ChatWindow Component – Main chat interface.
 * Displays message history, handles user input, and sends messages.
 * Auto-scrolls to bottom when new messages arrive.
 */

import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { useChat } from '../context/ChatContext'
import Message from './Message'
import { UI_STRINGS } from '../utils/uiStrings'

export default function ChatWindow() {
  // Get chat state and functions from context
  const { messages, isLoading, sendMessage } = useChat()
  
  // Local state for input field
  const [input, setInput] = useState('')
  
  // Ref for auto-scrolling to latest message
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const language = localStorage.getItem('appLanguage') || 'en'

  /**
   * Auto-scroll to bottom whenever messages change
   */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Keep placeholder translated when loading state or language changes
  useLayoutEffect(() => {
    const lang = localStorage.getItem('appLanguage') || 'en'
    const key = isLoading ? 'chatWaitingPlaceholder' : 'chatInputPlaceholder'
    const original = UI_STRINGS[key] || ''
    if (!inputRef?.current) return
    if (lang === 'en') {
      inputRef.current.placeholder = original
      return
    }
    // translate single placeholder
    (async () => {
      const { translateText } = await import('../services/translate')
      const translated = await translateText(original, lang)
      inputRef.current.placeholder = translated || original
    })()
  }, [isLoading])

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
            <h3 data-i18n="chatWelcomeTitle">Welcome to ChatUI</h3>
            <p data-i18n="chatWelcomeText">Ask me anything! I'm here to help.</p>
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
            <div className="dots">
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
            </div>
            <span data-i18n="chatTypingIndicator">AI is thinking...</span>
          </div>
        )}
        
        {/* Invisible anchor for auto-scroll */}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Message Input Form */}
      <form className="message-input-form" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          data-i18n="chatInputPlaceholder"
          placeholder={"Type your message..."}
          disabled={isLoading}
          autoComplete="off"
        />
        <button type="submit" disabled={isLoading || !input.trim()}>
          <span data-i18n="chatSendButton">Send</span>
        </button>
      </form>
    </div>
  )
}
import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { useChat } from '../context/ChatContext'
import Message from './Message'
import { UI_STRINGS } from '../utils/uiStrings'

export default function ChatWindow() {
  const { messages, isLoading, sendMessage, cancelCurrentRequest } = useChat()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  
  // Modal state – independent of isLoading
  const [modalVisible, setModalVisible] = useState(false)
  const [modalType, setModalType] = useState('timeout') // 'timeout' for first 5 min
  const timerRef = useRef(null)
  const language = localStorage.getItem('appLanguage') || 'en'

  /**
   * Auto‑scroll to bottom when messages change
   */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  /**
   * Translate placeholder text when loading state or language changes
   */
  useLayoutEffect(() => {
    const lang = localStorage.getItem('appLanguage') || 'en'
    const key = isLoading ? 'chatWaitingPlaceholder' : 'chatInputPlaceholder'
    const original = UI_STRINGS[key] || ''
    if (!inputRef.current) return
    if (lang === 'en') {
      inputRef.current.placeholder = original
      return
    }
    import('../services/translate').then(({ translateText }) => {
      translateText(original, lang).then(translated => {
        inputRef.current.placeholder = translated || original
      })
    })
  }, [isLoading, language])

  /**
   * Manage the 5‑minute timer for the modal
   */
  useEffect(() => {
    if (isLoading) {
      // Clear any existing timer before starting a new one
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        // Only show modal if still loading and modal not already shown
        if (isLoading && !modalVisible) {
          setModalVisible(true)
          setModalType('timeout')
        }
      }, 5 * 60 * 1000) // 5 minutes
    } else {
      // When response arrives, we DO NOT auto‑close the modal.
      // The modal stays visible until the user clicks a button.
      // However, we clear the timer because we no longer need to show a new modal.
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
    // Cleanup on unmount or when isLoading changes
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [isLoading]) // modalVisible is not a dependency to avoid re‑triggering

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    await sendMessage(input)
    setInput('')
  }

  /**
   * User clicked "Proceed" – continue waiting (no further timer, modal dismissed)
   */
  const handleProceed = () => {
    setModalVisible(false)
    // No new timer – the request continues, user will see the response when it arrives.
    // If the user wants to wait indefinitely, they just keep the modal closed.
  }

  /**
   * User clicked "Stop" – cancel the request and close modal
   */
  const handleStop = () => {
    if (typeof cancelCurrentRequest === 'function') {
      cancelCurrentRequest()
    }
    setModalVisible(false)
    // The `isLoading` will become false after cancellation.
  }

  /**
   * Prevent closing modal when clicking on overlay (only buttons can close)
   */
  const handleOverlayClick = (e) => {
    // Do nothing – modal stays open unless user clicks a button
    e.stopPropagation()
  }

  return (
    <div className="chat-window">
      {/* Messages Container */}
      <div className="messages-container">
        {messages.length === 0 && (
          <div className="welcome-message">
            <h3 data-i18n="chatWelcomeTitle">Welcome to ChatUI</h3>
            <p data-i18n="chatWelcomeText">Ask me anything! I'm here to help.</p>
          </div>
        )}
        
        {messages.map((msg, index) => (
          <Message 
            key={index}
            role={msg.role}
            content={msg.content}
            timestamp={msg.timestamp}
          />
        ))}
        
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
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input Form */}
      <form className="message-input-form" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          data-i18n="chatInputPlaceholder"
          placeholder="Type your message..."
          disabled={isLoading}
          autoComplete="off"
        />
        <button type="submit" disabled={isLoading || !input.trim()}>
          <span data-i18n="chatSendButton">Send</span>
        </button>
      </form>

      {/* Modal – stays open until user clicks a button */}
      {modalVisible && (
        <div className="modal-overlay" onClick={handleOverlayClick}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Request Processing</h3>
            <p>The assistant has been processing your request for 5 minutes. Do you want to proceed with the task?</p>
            <div className="modal-actions">
              <button className="btn-primary" onClick={handleProceed}>Proceed</button>
              <button className="btn-secondary" onClick={handleStop}>Stop</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
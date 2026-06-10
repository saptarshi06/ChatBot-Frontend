/**
 * Chat Context – manages conversation state, message history,
 * and communication with the chat API endpoint.
 * Persists messages in sessionStorage for the current session.
 */

import { createContext, useContext, useState, useEffect } from 'react'
import { chatAPI } from '../services/api'

// Create the chat context
const ChatContext = createContext()

/**
 * ChatProvider component – wraps chat-related components and provides
 * message state, send function, and loading indicator.
 */
export const ChatProvider = ({ children }) => {
  // Array of message objects: { role: 'user'|'assistant', content: string, timestamp: number }
  const [messages, setMessages] = useState([])
  
  // True while waiting for API response (disables input, shows typing indicator)
  const [isLoading, setIsLoading] = useState(false)
  
  // Optional: store current conversation ID (if backend supports multiple conversations)
  const [currentConversationId, setCurrentConversationId] = useState(null)

  // On mount, load previous chat history from sessionStorage
  useEffect(() => {
    const savedMessages = sessionStorage.getItem('chatHistory')
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages))
    }
    
    const savedConvId = sessionStorage.getItem('currentConversationId')
    if (savedConvId) {
      setCurrentConversationId(savedConvId)
    }
  }, [])

  // Whenever messages change, persist to sessionStorage
  useEffect(() => {
    sessionStorage.setItem('chatHistory', JSON.stringify(messages))
  }, [messages])

  // Persist conversation ID when it changes
  useEffect(() => {
    if (currentConversationId) {
      sessionStorage.setItem('currentConversationId', currentConversationId)
    }
  }, [currentConversationId])

  /**
   * Sends a user message to the chat API and appends the assistant's reply.
   * @param {string} text - The user's message content
   */
  const sendMessage = async (text) => {
    // Prevent empty messages
    if (!text.trim()) return

    // Create user message object
    const userMessage = {
      role: 'user',
      content: text,
      timestamp: Date.now()
    }
    
    // Optimistically add user message to UI
    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      // Call the backend chat endpoint
      const response = await chatAPI.sendMessage(text)
      
      // Create assistant message from response
      const assistantMessage = {
        role: 'assistant',
        content: response.data.reply,
        timestamp: Date.now()
      }
      
      // Add assistant message to conversation
      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Chat API error:', error)
      
      // Add error message for user feedback
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: Date.now()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Clears all messages from current conversation.
   * Also removes chat history from sessionStorage.
   */
  const clearChat = () => {
    setMessages([])
    sessionStorage.removeItem('chatHistory')
    // Optionally reset conversation ID
    setCurrentConversationId(null)
    sessionStorage.removeItem('currentConversationId')
  }

  /**
   * Creates a new conversation (clears current and maybe starts fresh ID).
   * Can be expanded to support multiple conversation threads.
   */
  const newConversation = () => {
    clearChat()
    // Future: generate new conversation ID from backend
  }

  // Provide state and functions to children
  return (
    <ChatContext.Provider value={{
      messages,
      isLoading,
      currentConversationId,
      sendMessage,
      clearChat,
      newConversation
    }}>
      {children}
    </ChatContext.Provider>
  )
}

/**
 * Custom hook to use chat context in any component.
 * @returns {object} - Chat context value
 */
export const useChat = () => {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}
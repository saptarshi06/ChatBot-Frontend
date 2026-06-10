/**
 * Chat Context – manages conversation state, message history,
 * and communication with the chat API endpoint.
 * Persists messages in sessionStorage for the current session.
 */

import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { chatAPI } from '../services/api'
import { translateBatch } from '../services/translate';
import { useAuth } from './AuthContext'

// Create the chat context
const ChatContext = createContext()

/**
 * ChatProvider component – wraps chat-related components and provides
 * message state, send function, and loading indicator.
 */
export const ChatProvider = ({ children }) => {
  // Array of message objects for the active conversation
  const [messages, setMessages] = useState([])
  // Conversations list for the user: [{id, messages: [], lastUpdated}]
  const [conversations, setConversations] = useState([])
  // True while waiting for API response (disables input, shows typing indicator)
  const [isLoading, setIsLoading] = useState(false)
  // Current conversation id
  const [currentConversationId, setCurrentConversationId] = useState(null)
  const { user } = useAuth()
  // Track the current request id and cancellation flag so a user can cancel long-running requests
  const currentRequestIdRef = useRef(null)
  const cancelRequestedRef = useRef(false)

  // On mount or when user changes, load chat history from backend (per-user) or sessionStorage for anonymous
  useEffect(() => {
    const load = async () => {
      try {
        if (user?.email) {
          const res = await chatAPI.getHistory(user.email)
          const convsRaw = res.data.conversations || []
          // sanitize messages (remove legacy 'Echo:' prefixes) and ensure title
          const convs = convsRaw.map(c => {
            const msgs = (c.messages || []).map(m => ({ ...m, content: (m.content || '').replace(/^Echo:\s*/i, '') }))
            const title = c.title || (msgs[0] && msgs[0].content ? (msgs[0].content.slice(0,60) + (msgs[0].content.length>60? '...':'')) : 'New conversation')
            return { ...c, messages: msgs, title }
          }).sort((a,b) => (b.lastUpdated||0) - (a.lastUpdated||0))
          setConversations(convs)
          if (convs.length > 0) {
            const last = convs[0]
            setCurrentConversationId(last.id)
            setMessages(last.messages || [])
            // also store original copy
            sessionStorage.setItem('chatHistoryOriginal', JSON.stringify(last.messages || []))
            sessionStorage.setItem('chatHistory', JSON.stringify(last.messages || []))
          } else {
            // no conversations: start fresh
            setMessages([])
            setCurrentConversationId(null)
          }
          return
        }

        // Fallback: load from sessionStorage for anonymous/non-logged users
        const savedMessages = sessionStorage.getItem('chatHistory')
        if (savedMessages) {
          setMessages(JSON.parse(savedMessages))
        }

        const savedConvId = sessionStorage.getItem('currentConversationId')
        if (savedConvId) {
          setCurrentConversationId(savedConvId)
        }
      } catch (err) {
        console.error('Failed to load chat history:', err)
      }
    }
    load()
  }, [user])

  // Whenever messages change, persist to sessionStorage (active conversation)
  useEffect(() => {
    sessionStorage.setItem('chatHistory', JSON.stringify(messages))
    // also persist to backend for logged-in users
    const persist = async () => {
      try {
        if (user?.email && currentConversationId) {
          await chatAPI.saveHistory(user.email, currentConversationId, messages)
        }
      } catch (err) {
        // ignore persistence errors for now
      }
    }
    persist()
  }, [messages])

  // Persist conversation ID when it changes
  useEffect(() => {
    if (currentConversationId) {
      sessionStorage.setItem('currentConversationId', currentConversationId)
    }
  }, [currentConversationId])
  // On mount: if there's saved history, ensure we have an original-English copy and
  // translate/display messages according to current language.
  useEffect(() => {
    const saved = sessionStorage.getItem('chatHistory');
    const originalKey = 'chatHistoryOriginal';
    if (saved) {
      let savedMessages = JSON.parse(saved);

      // Ensure original copy exists (assume saved is the original English if missing)
      if (!sessionStorage.getItem(originalKey)) {
        sessionStorage.setItem(originalKey, JSON.stringify(savedMessages));
      }

      const originalMessages = JSON.parse(sessionStorage.getItem(originalKey));
      const language = localStorage.getItem('appLanguage') || 'en';

      if (language !== 'en') {
        // Translate original messages into selected language
        const translateMessages = async () => {
          const contents = originalMessages.map(m => m.content);
          const translated = await translateBatch(contents, language);
          const translatedMessages = originalMessages.map((msg, idx) => ({ ...msg, content: translated[idx] }));
          setMessages(translatedMessages);
          sessionStorage.setItem('chatHistory', JSON.stringify(translatedMessages));
        };
        translateMessages();
      } else {
        setMessages(originalMessages);
        sessionStorage.setItem('chatHistory', JSON.stringify(originalMessages));
      }
    }

    // Listen for language change events dispatched by LanguageSelector
    const onLangChange = async (e) => {
      const newLang = e?.detail || (localStorage.getItem('appLanguage') || 'en');
      const originalMessages = JSON.parse(sessionStorage.getItem(originalKey) || '[]');
      if (newLang === 'en') {
        setMessages(originalMessages);
        sessionStorage.setItem('chatHistory', JSON.stringify(originalMessages));
        return;
      }
      const contents = originalMessages.map(m => m.content);
      const translated = await translateBatch(contents, newLang);
      const translatedMessages = originalMessages.map((msg, idx) => ({ ...msg, content: translated[idx] }));
      setMessages(translatedMessages);
      sessionStorage.setItem('chatHistory', JSON.stringify(translatedMessages));
    };

    window.addEventListener('appLanguageChanged', onLangChange);
    return () => window.removeEventListener('appLanguageChanged', onLangChange);
  }, []);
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
    
    // Reset cancel flag for this request
    cancelRequestedRef.current = false
    const reqId = Date.now()
    currentRequestIdRef.current = reqId

    // Optimistically add user message to UI
    setMessages(prev => {
      const next = [...prev, userMessage]
      try {
        const originalKey = 'chatHistoryOriginal'
        const lang = localStorage.getItem('appLanguage') || 'en'
        if (lang === 'en') {
          const orig = JSON.parse(sessionStorage.getItem(originalKey) || '[]')
          orig.push(userMessage)
          sessionStorage.setItem(originalKey, JSON.stringify(orig))
        }
      } catch (err) {
        // ignore
      }
      return next
    })
    setIsLoading(true)

    try {
      // Call the backend chat endpoint
      const response = await chatAPI.sendMessage(text, currentConversationId, user?.email)
      const convIdFromServer = response.data.conversationId
      if (convIdFromServer && !currentConversationId) {
        setCurrentConversationId(convIdFromServer)
      }
      
      // Normalize reply: strip simple echo prefixes
      let reply = response.data.reply || ''
      reply = reply.replace(/^Echo:\s*/i, '')

      // Create assistant message from response
      const assistantMessage = {
        role: 'assistant',
        content: reply,
        timestamp: Date.now()
      }
      
      // If the user cancelled the request while it was processing, ignore the response
      if (cancelRequestedRef.current && currentRequestIdRef.current === reqId) {
        return
      }

      // Prevent duplicate assistant messages (some backends may send the same reply twice)
      setMessages(prev => {
        const last = prev[prev.length - 1]
        if (last && last.role === 'assistant' && last.content === assistantMessage.content) {
          return prev
        }
        const next = [...prev, assistantMessage]
        try {
          const originalKey = 'chatHistoryOriginal'
          const lang = localStorage.getItem('appLanguage') || 'en'
          if (lang === 'en') {
            const orig = JSON.parse(sessionStorage.getItem(originalKey) || '[]')
            orig.push(assistantMessage)
            sessionStorage.setItem(originalKey, JSON.stringify(orig))
          }
        } catch (err) {
          // ignore
        }

        // Update conversations list with latest messages and lastUpdated
        if (user?.email) {
          setConversations(prevConvs => {
            const convs = prevConvs.slice()
            const idx = convs.findIndex(c => c.id === (convIdFromServer || currentConversationId))
            if (idx >= 0) {
              convs[idx] = { ...convs[idx], messages: next, lastUpdated: Date.now() }
            } else if (convIdFromServer) {
              convs.push({ id: convIdFromServer, messages: next, lastUpdated: Date.now(), title: next[0]?.content?.slice(0,60) || 'New conversation' })
            }
            // sort by lastUpdated desc
            convs.sort((a,b) => (b.lastUpdated || 0) - (a.lastUpdated || 0))
            return convs
          })
        }

        return next
      })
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
      // Only clear loading if not cancelled externally
      if (!cancelRequestedRef.current) {
        setIsLoading(false)
      }
    }
  }

  /**
   * Allow UI to cancel the currently pending request. This does not abort the network
   * call (axios doesn't use AbortController here) but prevents the result from being
   * applied to the UI and marks loading as false.
   */
  const cancelCurrentRequest = () => {
    cancelRequestedRef.current = true
    currentRequestIdRef.current = null
    setIsLoading(false)
    setMessages(prev => [...prev, { role: 'assistant', content: 'Reply stopped.', timestamp: Date.now() }])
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
    // Create a new conversation entry locally and persist for logged-in users
    const id = Date.now().toString()
    const conv = { id, messages: [], lastUpdated: Date.now() }
    setConversations(prev => [...prev, conv])
    setCurrentConversationId(id)
    // Persist immediately
    if (user?.email) {
      chatAPI.saveHistory(user.email, id, [])
    }
  }

  const selectConversation = (convId) => {
    const conv = conversations.find(c => c.id === convId)
    if (conv) {
      setCurrentConversationId(convId)
      setMessages(conv.messages || [])
      sessionStorage.setItem('chatHistoryOriginal', JSON.stringify(conv.messages || []))
      sessionStorage.setItem('chatHistory', JSON.stringify(conv.messages || []))
    }
  }

  // Provide state and functions to children
  return (
    <ChatContext.Provider value={{
      messages,
      isLoading,
      currentConversationId,
      conversations,
      sendMessage,
      cancelCurrentRequest,
      clearChat,
      newConversation
      , selectConversation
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
/**
 * Message Component – Renders a single chat message bubble.
 * Displays different styling for user vs assistant messages.
 * Shows avatar, content, and timestamp.
 */

export default function Message({ role, content, timestamp }) {
  // Format timestamp to readable time (e.g., "3:45 PM")
  const formatTime = (timestamp) => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  // Avatar icon based on role
  const avatar = role === 'user' ? '👤' : '🤖'
  
  // Role-based CSS class: 'user' or 'assistant'
  const messageClass = `message ${role}`

  return (
    <div className={messageClass}>
      {/* Avatar icon */}
      <div className="avatar" title={role === 'user' ? 'You' : 'Assistant'}>
        {avatar}
      </div>
      
      {/* Message content bubble */}
      <div className="content">
        {content}
      </div>
      
      {/* Timestamp (only if provided) */}
      {timestamp && (
        <div className="timestamp">
          {formatTime(timestamp)}
        </div>
      )}
    </div>
  )
}
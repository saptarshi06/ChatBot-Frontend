/**
 * Navbar Component – Displays application header.
 * Always visible on the chat page.
 */

export default function Navbar() {
  return (
    <nav className="navbar">
      {/* Logo / App name */}
      <div className="logo">
        <span data-i18n="appName">CopilotBroker ChatUI</span>
      </div>
    </nav>
  )
}
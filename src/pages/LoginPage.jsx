/**
 * LoginPage – Simple wrapper component for the Login form.
 * Imports the Login component and applies shared styles.
 */

import Login from '../components/Login'
import '../styles/login.css'   // Shared styles for login/signup pages

export default function LoginPage() {
  return <Login />
}
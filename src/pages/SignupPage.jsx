/**
 * SignupPage – Simple wrapper component for the Signup form.
 * Imports the Signup component and applies shared authentication styles.
 */

import Signup from '../components/Signup'
import '../styles/login.css'   // Reuse same styles as login page

export default function SignupPage() {
  return <Signup />
}
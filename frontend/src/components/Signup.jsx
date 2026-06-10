import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LanguageSelector from './LanguageSelector';

export default function Signup() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [currentLang, setCurrentLang] = useState(localStorage.getItem('appLanguage') || 'en');
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    try {
      await signup(username, email, password);
      // Redirect to login page on success
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    }
  };

  const handleLanguageChange = (lang) => {
    setCurrentLang(lang);
  };

  return (
    <div className="auth-container">
      <div className="auth-form">
        <LanguageSelector onLanguageChange={handleLanguageChange} currentLang={currentLang} />
        
        <form onSubmit={handleSubmit}>
          <h2 data-i18n="signupTitle">Create an Account</h2>
          {error && <div className="error">{error}</div>}
          <input
            type="text"
            placeholder="Username"
            data-i18n="signupUsernamePlaceholder"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email address"
            data-i18n="signupEmailPlaceholder"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password (min. 6 characters)"
            data-i18n="signupPasswordPlaceholder"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirm password"
            data-i18n="signupConfirmPlaceholder"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <button type="submit" data-i18n="signupButton">Sign Up</button>
          <p>
            <span data-i18n="signupHasAccount">Already have an account?</span>{' '}
            <a href="/login" data-i18n="signupLoginLink">Login</a>
          </p>
        </form>
      </div>
    </div>
  );
}
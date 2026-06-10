import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LanguageSelector from './LanguageSelector';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [currentLang, setCurrentLang] = useState(localStorage.getItem('appLanguage') || 'en');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/chat');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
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
          <h2 data-i18n="loginTitle">Login</h2>
          {/* Do NOT use data-i18n on dynamic error – it's user-specific */}
          {error && <div className="error">{error}</div>}
          <input
            type="email"
            placeholder="Email address"
            data-i18n="loginEmailPlaceholder"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            data-i18n="loginPasswordPlaceholder"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" data-i18n="loginButton">Login</button>
          <p>
            <span data-i18n="loginNoAccount">Don't have an account?</span>{' '}
            <a href="/signup" data-i18n="loginSignupLink">Sign up</a>
          </p>
        </form>
      </div>
    </div>
  );
}
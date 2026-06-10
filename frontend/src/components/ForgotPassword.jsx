import { useState } from 'react';
import { authAPI } from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authAPI.forgotPassword(email);  // you need to add this endpoint later
      setMessage('Password reset link sent to your email.');
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset email.');
      setMessage('');
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2 data-i18n="forgotPasswordTitle">Reset Password</h2>
        {message && <div className="success">{message}</div>}
        {error && <div className="error">{error}</div>}
        <input
          data-i18n="forgotPasswordEmailPlaceholder"
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button data-i18n="forgotPasswordSendButton" type="submit">Send Reset Link</button>
        <p><a data-i18n="forgotPasswordBackLink" href="/login">Back to Login</a></p>
      </form>
    </div>
  );
}
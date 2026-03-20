import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import reneLogo from '../assets/rene-logo.svg';
import '../styles/Auth.css';

export default function LoginScreen() {
  const { login, signUpWithSocial } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const prefilledEmail = (location.state as { email?: string })?.email || '';

  const [email, setEmail] = useState(prefilledEmail);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');

  const handleLogin = async () => {
    setError('');
    const success = await login(email, password);
    if (success) {
      navigate('/home', { replace: true });
    } else {
      setError('Wrong email or password. Try again.');
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    const success = await signUpWithSocial(provider);
    if (success) {
      navigate('/home', { replace: true });
    }
  };

  const handleForgotPassword = () => {
    setForgotMessage("If that email is registered, a reset link is on its way.");
  };

  return (
    <div className="auth-screen">
      <div className="auth-content">
        <div className="auth-logo">
          <img src={reneLogo} alt="" className="auth-logo-icon" />
          <span className="auth-logo-text">I am</span>
        </div>
        <h1>Welcome back</h1>

        <button className="btn btn-social" onClick={() => handleSocialLogin('google')}>
          <span className="social-icon">G</span>
          Log in with Google
        </button>
        <button className="btn btn-social" onClick={() => handleSocialLogin('apple')}>
          <span className="social-icon"></span>
          Log in with Apple
        </button>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <div className="input-group">
          <label>Email address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="input-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />
        </div>

        {error && <p className="auth-error">{error}</p>}
        {forgotMessage && <p className="auth-success">{forgotMessage}</p>}

        <button className="btn btn-primary" onClick={handleLogin}>
          Log in
        </button>

        <button className="btn-link small" onClick={handleForgotPassword}>
          Forgot your password? We'll sort it.
        </button>

        <p className="auth-footer">
          Don't have an account?{' '}
          <button className="btn-inline-link" onClick={() => navigate('/signup')}>
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import reneLogo from '../assets/rene-logo.svg';
import '../styles/Auth.css';

export default function SignUpScreen() {
  const { signUpWithEmail, signUpWithSocial } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [verificationSent, setVerificationSent] = useState(false);
  const [sentEmail, setSentEmail] = useState('');
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendMessage, setResendMessage] = useState('');

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      newErrors.email = 'Something went wrong with the email address you have entered.';
    }
    if (password.length < 8) {
      newErrors.password = 'The password does not meet minimum requirements (at least 8 characters).';
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'The passwords you have entered are not matching.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEmailSignUp = async () => {
    if (!validate()) return;
    const result = await signUpWithEmail(email, password);
    if (result.success) {
      setSentEmail(email);
      setVerificationSent(true);
    } else if (result.error === 'exists') {
      setErrors({
        email: 'An account with this email already exists.',
      });
    }
  };

  const handleSocialSignUp = async (provider: 'google' | 'apple') => {
    const success = await signUpWithSocial(provider);
    if (success) {
      navigate('/onboarding');
    }
  };

  const handleResend = () => {
    setResendDisabled(true);
    setResendMessage('Sent. Check your inbox (and your spam folder).');
    setTimeout(() => {
      setResendDisabled(false);
      setResendMessage('');
    }, 60000);
  };

  const handleVerify = () => {
    navigate('/verify-email');
  };

  if (verificationSent) {
    return (
      <div className="auth-screen">
        <div className="auth-content">
          <div className="auth-logo">
            <img src={reneLogo} alt="" className="auth-logo-icon" />
            <span className="auth-logo-text">I am</span>
          </div>
          <h1>Check your inbox</h1>
          <p className="auth-subtitle">
            We sent a link to <strong>{sentEmail}</strong>. Tap it and you're in.
          </p>
          {resendMessage && <p className="auth-success">{resendMessage}</p>}
          <button
            className="btn btn-secondary"
            onClick={handleResend}
            disabled={resendDisabled}
          >
            {resendDisabled ? 'Resend email (wait 60s)' : "Didn't get it? Resend"}
          </button>
          <p className="auth-hint">Also check your spam folder.</p>
          <button className="btn btn-primary" onClick={handleVerify} style={{ marginTop: 16 }}>
            I've verified my email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-screen">
      <div className="auth-content">
        <div className="auth-logo">
          <img src={reneLogo} alt="" className="auth-logo-icon" />
          <span className="auth-logo-text">I am</span>
        </div>
        <h1>Create your account</h1>

        <button className="btn btn-social" onClick={() => handleSocialSignUp('google')}>
          <span className="social-icon">G</span>
          Sign up with Google
        </button>
        <button className="btn btn-social" onClick={() => handleSocialSignUp('apple')}>
          <span className="social-icon"></span>
          Sign up with Apple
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
          {errors.email && (
            <span className="input-error">
              {errors.email}{' '}
              {errors.email.includes('already exists') && (
                <button
                  className="btn-inline-link"
                  onClick={() => navigate('/login', { state: { email } })}
                >
                  Log in instead?
                </button>
              )}
            </span>
          )}
        </div>

        <div className="input-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />
          {errors.password && <span className="input-error">{errors.password}</span>}
        </div>

        <div className="input-group">
          <label>Confirm password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
          />
          {errors.confirmPassword && (
            <span className="input-error">{errors.confirmPassword}</span>
          )}
        </div>

        <button className="btn btn-primary" onClick={handleEmailSignUp}>
          Sign up with email
        </button>

        <p className="auth-footer">
          Already have an account?{' '}
          <button className="btn-inline-link" onClick={() => navigate('/login')}>
            Log in
          </button>
        </p>
      </div>
    </div>
  );
}

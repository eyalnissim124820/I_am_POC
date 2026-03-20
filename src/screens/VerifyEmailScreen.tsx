import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import reneLogo from '../assets/rene-logo.svg';
import '../styles/Auth.css';

export default function VerifyEmailScreen() {
  const { verifyEmail } = useApp();
  const navigate = useNavigate();

  const handleVerify = () => {
    verifyEmail();
    navigate('/onboarding', { replace: true });
  };

  return (
    <div className="auth-screen">
      <div className="auth-content">
        <div className="auth-logo">
          <img src={reneLogo} alt="" className="auth-logo-icon" />
          <span className="auth-logo-text">I am</span>
        </div>
        <h1>Verify your email</h1>
        <p className="auth-subtitle">
          In a real app, clicking the link in your email would verify your account. For this demo,
          tap the button below to simulate verification.
        </p>
        <button className="btn btn-primary" onClick={handleVerify}>
          Verify my email
        </button>
      </div>
    </div>
  );
}

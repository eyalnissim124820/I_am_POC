import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import '../styles/Welcome.css';

export default function WelcomeScreen() {
  const { user } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.isVerified && user.isOnboarded) {
      navigate('/home', { replace: true });
    }
  }, [user, navigate]);

  return (
    <div className="welcome-screen">
      <div className="welcome-content">
        <div className="welcome-logo">I Am</div>
        <h1 className="welcome-headline">You used to write that yourself.</h1>
        <p className="welcome-subheadline">
          AI is doing more of your thinking every day. I Am trains the parts of your mind worth
          keeping.
        </p>
        <button className="btn btn-primary btn-large" onClick={() => navigate('/signup')}>
          Get started
        </button>
        <button className="btn-link" onClick={() => navigate('/login')}>
          I already have an account
        </button>
      </div>
    </div>
  );
}

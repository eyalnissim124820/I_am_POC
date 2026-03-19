import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import '../styles/Splash.css';

export default function SplashScreen() {
  const { user, isLoading } = useApp();
  const navigate = useNavigate();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!showSplash && !isLoading) {
      if (user && user.isVerified) {
        if (!user.isOnboarded) {
          navigate('/onboarding', { replace: true });
        } else {
          navigate('/home', { replace: true });
        }
      } else {
        navigate('/welcome', { replace: true });
      }
    }
  }, [showSplash, isLoading, user, navigate]);

  return (
    <div className="splash-screen">
      <div className="splash-logo-container">
        <div className="splash-logo">I Am</div>
        <div className="splash-pulse"></div>
      </div>
    </div>
  );
}

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import SplashScreen from './screens/SplashScreen';
import WelcomeScreen from './screens/WelcomeScreen';
import SignUpScreen from './screens/SignUpScreen';
import LoginScreen from './screens/LoginScreen';
import VerifyEmailScreen from './screens/VerifyEmailScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import AIConnectionScreen from './screens/AIConnectionScreen';
import PersonalAnalysisScreen from './screens/PersonalAnalysisScreen';
import HomeScreen from './screens/HomeScreen';
import GamesScreen from './screens/GamesScreen';
import ProgressScreen from './screens/ProgressScreen';
import SettingsScreen from './screens/SettingsScreen';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="app-container">
          <Routes>
            <Route path="/" element={<SplashScreen />} />
            <Route path="/welcome" element={<WelcomeScreen />} />
            <Route path="/signup" element={<SignUpScreen />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/verify-email" element={<VerifyEmailScreen />} />
            <Route path="/onboarding" element={<OnboardingScreen />} />
            <Route path="/ai-connection" element={<AIConnectionScreen />} />
            <Route path="/personal-analysis" element={<PersonalAnalysisScreen />} />
            <Route path="/home" element={<HomeScreen />} />
            <Route path="/games" element={<GamesScreen />} />
            <Route path="/progress" element={<ProgressScreen />} />
            <Route path="/settings" element={<SettingsScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;

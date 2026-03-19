import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import BottomNav from '../components/BottomNav';
import '../styles/Home.css';

export default function HomeScreen() {
  const { user, getRecommendedAbility, hasTrainedToday, getLevelName } = useApp();
  const navigate = useNavigate();

  if (!user) {
    navigate('/welcome', { replace: true });
    return null;
  }

  const trainedToday = hasTrainedToday();
  const recommendedAbility = getRecommendedAbility();
  const isFirstTime = user.sessionsCompleted === 0;
  const isGeneric = user.profileType === 'generic';
  const streakBroken =
    user.lastTrainedDate &&
    !trainedToday &&
    new Date().getTime() - new Date(user.lastTrainedDate).getTime() > 86400000 * 1.5;

  const getGreeting = () => {
    if (isFirstTime) return `Ready to start, ${user.firstName || 'friend'}?`;
    if (streakBroken) return `Let's rebuild, ${user.firstName || 'friend'}.`;
    if (trainedToday) return `Done for today, ${user.firstName || 'friend'}. See you tomorrow.`;
    return `Back, ${user.firstName || 'friend'}. Your streak is waiting.`;
  };

  const getSubtext = () => {
    if (isFirstTime)
      return 'Your first session is ready. It targets your most at-risk ability based on your cognitive profile.';
    if (streakBroken) return 'You missed a day. It happens. Your streak starts again today.';
    return '';
  };

  const currentLevel = getLevelName(user.currentLevel);
  const nextLevel = getLevelName(user.currentLevel + 1);
  const xpProgress =
    user.xpToNextLevel > 0
      ? Math.min(100, Math.round((user.currentXP / user.xpToNextLevel) * 100))
      : 100;

  return (
    <div className="home-screen">
      <div className="home-content">
        {isGeneric && (
          <div className="generic-banner" onClick={() => navigate('/ai-connection')}>
            Your profile is generic. Connect your AI to get a training plan built around you.
          </div>
        )}

        <div className="home-header">
          <h1>{getGreeting()}</h1>
          {getSubtext() && <p className="home-subtext">{getSubtext()}</p>}
        </div>

        <div className="stats-row" onClick={() => navigate('/progress')}>
          <div className="stat-item">
            <span className="stat-value">
              {user.streakCount >= 3 && '🔥 '}
              {user.streakCount} day streak
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{user.points} pts</span>
          </div>
        </div>

        <div className="session-card">
          <div className="session-card-header">
            <span className="session-label">
              {isFirstTime ? 'Your first session' : "Today's session"}
            </span>
            {trainedToday && <span className="completed-badge">Completed</span>}
          </div>
          <h3 className="session-ability">{recommendedAbility}</h3>
          <p className="session-title">
            {isFirstTime
              ? `${recommendedAbility} — Level 1`
              : trainedToday
                ? 'Come back tomorrow for your next session.'
                : `${recommendedAbility} Training`}
          </p>
          {!trainedToday && <span className="session-duration">~5 min</span>}
          <button
            className={`btn ${trainedToday ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => navigate('/games', { state: { ability: recommendedAbility } })}
          >
            {trainedToday ? 'Train again' : 'Start session'}
          </button>
        </div>

        <div className="profile-snapshot" onClick={() => navigate('/personal-analysis')}>
          <h3>Your cognitive profile</h3>
          <div className="snapshot-grid">
            {user.cognitiveProfile.map((ability) => (
              <div key={ability.name} className="snapshot-item">
                <span className="snapshot-name">{ability.name}</span>
                <span
                  className={`snapshot-level ${ability.level.toLowerCase().replace(' ', '-')}`}
                >
                  {ability.level}
                </span>
              </div>
            ))}
          </div>
        </div>

        {!isFirstTime && (
          <div className="level-journey" onClick={() => navigate('/progress')}>
            <h3>Next level journey</h3>
            <div className="level-info">
              <span className="current-level">
                Level {user.currentLevel} — {currentLevel}
              </span>
              <div className="xp-bar">
                <div className="xp-fill" style={{ width: `${xpProgress}%` }} />
              </div>
              <span className="next-level">
                Level {user.currentLevel + 1} — {nextLevel} — unlocks advanced sessions
              </span>
            </div>
          </div>
        )}
      </div>
      <BottomNav active="home" />
    </div>
  );
}

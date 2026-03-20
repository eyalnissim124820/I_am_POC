import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { ABILITY_COLORS } from '../types';
import BottomNav from '../components/BottomNav';
import '../styles/Progress.css';

export default function ProgressScreen() {
  const { user, getLevelName } = useApp();
  const navigate = useNavigate();

  if (!user) {
    navigate('/welcome', { replace: true });
    return null;
  }

  const xpProgress =
    user.xpToNextLevel > 0
      ? Math.min(100, Math.round((user.currentXP / user.xpToNextLevel) * 100))
      : 100;

  return (
    <div className="progress-screen">
      <div className="progress-content">
        <h1>Your progress</h1>

        <div className="progress-stats-grid">
          <div className="progress-stat-card">
            <span className="stat-number">{user.sessionsCompleted}</span>
            <span className="stat-label">Sessions</span>
          </div>
          <div className="progress-stat-card">
            <span className="stat-number">{user.points}</span>
            <span className="stat-label">Points</span>
          </div>
          <div className="progress-stat-card">
            <span className="stat-number">{user.streakCount}</span>
            <span className="stat-label">Day streak</span>
          </div>
          <div className="progress-stat-card">
            <span className="stat-number">Lv {user.currentLevel}</span>
            <span className="stat-label">{getLevelName(user.currentLevel)}</span>
          </div>
        </div>

        <div className="progress-level-section">
          <h3>Level progress</h3>
          <div className="level-progress-bar">
            <div className="level-bar-bg">
              <div className="level-bar-fill" style={{ width: `${xpProgress}%` }} />
            </div>
            <div className="level-labels">
              <span>Level {user.currentLevel} — {getLevelName(user.currentLevel)}</span>
              <span>{user.currentXP} / {user.xpToNextLevel} XP</span>
            </div>
          </div>
          <p className="next-level-text">
            Next: Level {user.currentLevel + 1} — {getLevelName(user.currentLevel + 1)}
          </p>
        </div>

        <div className="progress-abilities-section">
          <h3>Cognitive abilities</h3>
          {[...user.cognitiveProfile]
            .sort((a, b) => a.score - b.score)
            .map((ability) => {
              const colors = ABILITY_COLORS[ability.name] || { primary: '#534D44' };
              return (
                <div key={ability.name} className="progress-ability-row">
                  <div className="ability-row-header">
                    <span className="ability-row-name">{ability.name}</span>
                    <span
                      className={`level-badge ${ability.level.toLowerCase().replace(' ', '-')}`}
                    >
                      {ability.level}
                    </span>
                  </div>
                  <div className="ability-row-bar">
                    <div
                      className="ability-row-fill"
                      style={{ width: `${ability.score}%`, background: colors.primary }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>
      <BottomNav active="progress" />
    </div>
  );
}

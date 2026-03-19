import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import BottomNav from '../components/BottomNav';
import '../styles/Settings.css';

export default function SettingsScreen() {
  const {
    user,
    updatePersonalInfo,
    updatePassword,
    updateNotifications,
    logout,
    deleteAccount,
  } = useApp();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [personalInfoMessage, setPersonalInfoMessage] = useState('');
  const [personalInfoError, setPersonalInfoError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [showDeleteSheet, setShowDeleteSheet] = useState(false);
  const [deleteStep, setDeleteStep] = useState(1);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');

  if (!user) {
    navigate('/welcome', { replace: true });
    return null;
  }

  const isSocialLogin = user.authMethod === 'google' || user.authMethod === 'apple';

  const handleSavePersonalInfo = () => {
    setPersonalInfoError('');
    setPersonalInfoMessage('');
    if (!firstName.trim()) {
      setPersonalInfoError("First name can't be empty.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setPersonalInfoError("That doesn't look like a valid email address.");
      return;
    }
    updatePersonalInfo(firstName.trim(), lastName.trim(), email.trim());
    setPersonalInfoMessage('Changes saved.');
    setTimeout(() => setPersonalInfoMessage(''), 3000);
  };

  const handleUpdatePassword = async () => {
    setPasswordError('');
    setPasswordMessage('');
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError("The passwords you entered don't match.");
      return;
    }
    const success = await updatePassword(currentPassword, newPassword);
    if (success) {
      setPasswordMessage('Password updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setTimeout(() => setPasswordMessage(''), 3000);
    } else {
      setPasswordError("That's not your current password. Try again.");
    }
  };

  const handleDeleteAccount = async () => {
    if (!isSocialLogin && deleteStep === 1) {
      setDeleteStep(2);
      return;
    }
    // For social login, or step 2 for email
    if (!isSocialLogin) {
      const accounts = JSON.parse(localStorage.getItem('iam_accounts') || '{}');
      const account = accounts[user.email.toLowerCase()];
      if (!account || account.password !== deletePassword) {
        setDeleteError('Wrong password. Try again.');
        return;
      }
    }
    deleteAccount();
    navigate('/welcome', { replace: true, state: { deleted: true } });
  };

  const handleLogout = () => {
    logout();
    navigate('/welcome', { replace: true });
  };

  const hasPersonalInfoChanged =
    firstName !== user.firstName || lastName !== user.lastName || email !== user.email;

  return (
    <div className="settings-screen">
      {showDeleteSheet && (
        <div className="bottom-sheet-overlay" onClick={() => { setShowDeleteSheet(false); setDeleteStep(1); setDeleteError(''); }}>
          <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
            {deleteStep === 1 ? (
              <>
                <h2>Delete your account?</h2>
                <p>
                  This will permanently delete all your data — your profile, cognitive history,
                  training progress, and streak. This cannot be undone.
                </p>
                <button className="btn btn-destructive" onClick={handleDeleteAccount}>
                  Yes, delete my account
                </button>
                <button className="btn btn-primary" onClick={() => setShowDeleteSheet(false)}>
                  Cancel
                </button>
              </>
            ) : (
              <>
                <h2>Enter your password to confirm.</h2>
                <div className="input-group">
                  <label>Password</label>
                  <input
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                  />
                </div>
                {deleteError && <p className="input-error">{deleteError}</p>}
                <button className="btn btn-destructive" onClick={handleDeleteAccount}>
                  Delete my account
                </button>
                <button
                  className="btn-link"
                  onClick={() => {
                    setShowDeleteSheet(false);
                    setDeleteStep(1);
                    setDeleteError('');
                  }}
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="settings-content">
        <div className="settings-header">
          <h1>Settings</h1>
          <div className="profile-header">
            <div className="profile-avatar">
              {user.firstName?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="profile-info">
              <h2>
                {user.firstName} {user.lastName}
              </h2>
              <p>{user.email}</p>
              <p className="profile-stats">
                {user.points} pts · {user.streakCount} day streak
              </p>
            </div>
          </div>
        </div>

        {/* Personal Info */}
        <section className="settings-section">
          <h3>Personal info</h3>
          <div className="input-group">
            <label>First name</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Last name</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              readOnly={isSocialLogin}
            />
            {isSocialLogin && (
              <span className="input-hint">
                Managed by {user.authMethod === 'google' ? 'Google' : 'Apple'}
              </span>
            )}
          </div>
          {personalInfoError && <p className="input-error">{personalInfoError}</p>}
          {personalInfoMessage && <p className="success-message">{personalInfoMessage}</p>}
          <button
            className="btn btn-primary"
            onClick={handleSavePersonalInfo}
            disabled={!hasPersonalInfoChanged}
          >
            Save changes
          </button>
        </section>

        {/* Password */}
        {!isSocialLogin && (
          <section className="settings-section">
            <h3>Password</h3>
            <div className="input-group">
              <label>Current password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>New password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </div>
            <div className="input-group">
              <label>Confirm new password</label>
              <input
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
              />
            </div>
            {passwordError && <p className="input-error">{passwordError}</p>}
            {passwordMessage && <p className="success-message">{passwordMessage}</p>}
            <button className="btn btn-primary" onClick={handleUpdatePassword}>
              Update password
            </button>
          </section>
        )}

        {/* Connected AI */}
        <section className="settings-section">
          <h3>Connected AI</h3>
          <p className="connection-status">
            {user.profileType === 'analyzed'
              ? `Connected — last analyzed ${
                  user.lastAnalyzedDate
                    ? new Date(user.lastAnalyzedDate).toLocaleDateString()
                    : 'N/A'
                }`
              : 'Not connected'}
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/ai-connection')}>
            Update my profile
          </button>
        </section>

        {/* Notifications */}
        <section className="settings-section">
          <h3>Notifications</h3>
          <div className="toggle-row">
            <div className="toggle-info">
              <span className="toggle-title">Daily training reminder</span>
              <span className="toggle-subtext">
                A nudge when you haven't trained yet today.
              </span>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={user.notifications.dailyReminder}
                onChange={(e) => updateNotifications('dailyReminder', e.target.checked)}
              />
              <span className="toggle-slider" />
            </label>
          </div>
          <div className="toggle-row">
            <div className="toggle-info">
              <span className="toggle-title">Streak alerts</span>
              <span className="toggle-subtext">
                A heads up before your streak breaks.
              </span>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={user.notifications.streakAlerts}
                onChange={(e) => updateNotifications('streakAlerts', e.target.checked)}
              />
              <span className="toggle-slider" />
            </label>
          </div>
          <div className="toggle-row">
            <div className="toggle-info">
              <span className="toggle-title">Progress updates</span>
              <span className="toggle-subtext">
                Weekly summary of your cognitive training.
              </span>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={user.notifications.progressUpdates}
                onChange={(e) => updateNotifications('progressUpdates', e.target.checked)}
              />
              <span className="toggle-slider" />
            </label>
          </div>
        </section>

        {/* Legal */}
        <section className="settings-section">
          <h3>Legal</h3>
          <div className="legal-row" onClick={() => window.open('#privacy', '_blank')}>
            <span>Privacy Policy</span>
            <span className="arrow">→</span>
          </div>
          <div className="legal-row" onClick={() => window.open('#terms', '_blank')}>
            <span>Terms of Service</span>
            <span className="arrow">→</span>
          </div>
        </section>

        {/* Log out */}
        <section className="settings-section">
          <button className="btn btn-secondary btn-full" onClick={handleLogout}>
            Log out
          </button>
        </section>

        {/* Danger Zone */}
        <section className="settings-section danger-zone">
          <h3>Danger zone</h3>
          <button className="btn btn-destructive btn-full" onClick={() => setShowDeleteSheet(true)}>
            Delete my account
          </button>
        </section>
      </div>

      <BottomNav active="settings" />
    </div>
  );
}

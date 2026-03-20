import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { UserProfile, CognitiveAbility, SegmentationData } from '../types';
import { DEFAULT_COGNITIVE_PROFILE, LEVEL_NAMES, XP_THRESHOLDS } from '../types';

interface AppContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signUpWithEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUpWithSocial: (provider: 'google' | 'apple') => Promise<boolean>;
  verifyEmail: () => void;
  logout: () => void;
  deleteAccount: () => void;
  setUserName: (firstName: string) => void;
  saveSegmentation: (data: SegmentationData) => void;
  completeOnboarding: () => void;
  saveCognitiveProfile: (profile: CognitiveAbility[]) => void;
  skipAIConnection: () => void;
  completeSession: (abilityName: string, score: number) => {
    pointsEarned: number;
    xpEarned: number;
    streakExtended: boolean;
    leveledUp: boolean;
    tier: 'strong' | 'mid' | 'low';
  };
  updatePersonalInfo: (firstName: string, lastName: string, email: string) => void;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  updateNotifications: (key: string, value: boolean) => void;
  getRecommendedAbility: () => string;
  hasTrainedToday: () => boolean;
  getLevelName: (level: number) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'iam_user';
const ACCOUNTS_KEY = 'iam_accounts';

function loadUser(): UserProfile | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function saveUser(user: UserProfile | null) {
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function loadAccounts(): Record<string, { password: string; user: UserProfile }> {
  try {
    const stored = localStorage.getItem(ACCOUNTS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function saveAccount(email: string, password: string, user: UserProfile) {
  const accounts = loadAccounts();
  accounts[email.toLowerCase()] = { password, user };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = loadUser();
    setUser(stored);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    saveUser(user);
    if (user) {
      const accounts = loadAccounts();
      const key = user.email.toLowerCase();
      if (accounts[key]) {
        accounts[key].user = user;
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
      }
    }
  }, [user]);

  const login = async (email: string, password: string): Promise<boolean> => {
    const accounts = loadAccounts();
    const account = accounts[email.toLowerCase()];
    if (account && account.password === password) {
      setUser(account.user);
      return true;
    }
    return false;
  };

  const signUpWithEmail = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    const accounts = loadAccounts();
    if (accounts[email.toLowerCase()]) {
      return { success: false, error: 'exists' };
    }
    const newUser: UserProfile = {
      firstName: '',
      lastName: '',
      email,
      authMethod: 'email',
      isVerified: false,
      isOnboarded: false,
      profileType: 'generic',
      cognitiveProfile: DEFAULT_COGNITIVE_PROFILE,
      lastAnalyzedDate: null,
      points: 0,
      streakCount: 0,
      lastTrainedDate: null,
      currentLevel: 1,
      currentXP: 0,
      xpToNextLevel: XP_THRESHOLDS[2],
      sessionsCompleted: 0,
      segmentation: null,
      notifications: {
        dailyReminder: true,
        streakAlerts: true,
        progressUpdates: true,
      },
    };
    saveAccount(email, password, newUser);
    setUser(newUser);
    return { success: true };
  };

  const signUpWithSocial = async (provider: 'google' | 'apple'): Promise<boolean> => {
    const mockEmail = `user@${provider}.com`;
    const accounts = loadAccounts();
    if (accounts[mockEmail.toLowerCase()]) {
      setUser(accounts[mockEmail.toLowerCase()].user);
      return true;
    }
    const newUser: UserProfile = {
      firstName: provider === 'google' ? 'Google' : 'Apple',
      lastName: 'User',
      email: mockEmail,
      authMethod: provider,
      isVerified: true,
      isOnboarded: false,
      profileType: 'generic',
      cognitiveProfile: DEFAULT_COGNITIVE_PROFILE,
      lastAnalyzedDate: null,
      points: 0,
      streakCount: 0,
      lastTrainedDate: null,
      currentLevel: 1,
      currentXP: 0,
      xpToNextLevel: XP_THRESHOLDS[2],
      sessionsCompleted: 0,
      segmentation: null,
      notifications: {
        dailyReminder: true,
        streakAlerts: true,
        progressUpdates: true,
      },
    };
    saveAccount(mockEmail, '', newUser);
    setUser(newUser);
    return true;
  };

  const verifyEmail = () => {
    setUser((prev) => (prev ? { ...prev, isVerified: true } : null));
  };

  const logout = () => {
    setUser(null);
  };

  const deleteAccount = () => {
    if (user) {
      const accounts = loadAccounts();
      delete accounts[user.email.toLowerCase()];
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    }
    setUser(null);
  };

  const setUserName = (firstName: string) => {
    setUser((prev) => (prev ? { ...prev, firstName } : null));
  };

  const saveSegmentation = (data: SegmentationData) => {
    setUser((prev) => (prev ? { ...prev, segmentation: data } : null));
  };

  const completeOnboarding = () => {
    setUser((prev) => (prev ? { ...prev, isOnboarded: true } : null));
  };

  const saveCognitiveProfile = (profile: CognitiveAbility[]) => {
    setUser((prev) =>
      prev
        ? {
            ...prev,
            cognitiveProfile: profile,
            profileType: 'analyzed' as const,
            lastAnalyzedDate: new Date().toISOString(),
          }
        : null
    );
  };

  const skipAIConnection = () => {
    setUser((prev) =>
      prev ? { ...prev, profileType: 'generic' as const, isOnboarded: true } : null
    );
  };

  const hasTrainedToday = (): boolean => {
    if (!user?.lastTrainedDate) return false;
    const today = new Date().toDateString();
    return new Date(user.lastTrainedDate).toDateString() === today;
  };

  const completeSession = (abilityName: string, score: number) => {
    const tier: 'strong' | 'mid' | 'low' = score >= 75 ? 'strong' : score >= 40 ? 'mid' : 'low';
    const basePoints = 50;
    const bonusPoints = tier === 'strong' ? 30 : tier === 'mid' ? 15 : 0;
    const streakMultiplier = user && user.streakCount >= 3 ? 1.5 : 1;
    const pointsEarned = Math.round((basePoints + bonusPoints) * streakMultiplier);
    const xpEarned = 25 + (tier === 'strong' ? 15 : tier === 'mid' ? 8 : 0);

    const today = new Date().toDateString();
    const lastTrained = user?.lastTrainedDate
      ? new Date(user.lastTrainedDate).toDateString()
      : null;
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    let newStreak = user?.streakCount || 0;
    let streakExtended = false;
    if (lastTrained !== today) {
      if (lastTrained === yesterday) {
        newStreak += 1;
        streakExtended = true;
      } else if (!lastTrained) {
        newStreak = 1;
        streakExtended = true;
      } else if (lastTrained !== today) {
        newStreak = 1;
        streakExtended = true;
      }
    }

    const newXP = (user?.currentXP || 0) + xpEarned;
    let newLevel = user?.currentLevel || 1;
    let leveledUp = false;
    const nextLevelThreshold = XP_THRESHOLDS[newLevel + 1];
    if (nextLevelThreshold && newXP >= nextLevelThreshold) {
      newLevel += 1;
      leveledUp = true;
    }

    setUser((prev) => {
      if (!prev) return null;
      const updatedProfile = prev.cognitiveProfile.map((a) => {
        if (a.name === abilityName) {
          const newScore = Math.min(100, a.score + Math.round(xpEarned / 3));
          const newAbilityLevel: CognitiveAbility['level'] =
            newScore >= 70 ? 'Stable' : newScore >= 40 ? 'Moderate' : 'At risk';
          return { ...a, score: newScore, level: newAbilityLevel };
        }
        return a;
      });
      return {
        ...prev,
        points: prev.points + pointsEarned,
        streakCount: newStreak,
        lastTrainedDate: new Date().toISOString(),
        currentXP: newXP,
        currentLevel: newLevel,
        xpToNextLevel: XP_THRESHOLDS[newLevel + 1] || XP_THRESHOLDS[5],
        sessionsCompleted: prev.sessionsCompleted + 1,
        cognitiveProfile: updatedProfile,
      };
    });

    return { pointsEarned, xpEarned, streakExtended, leveledUp, tier };
  };

  const updatePersonalInfo = (firstName: string, lastName: string, email: string) => {
    setUser((prev) => (prev ? { ...prev, firstName, lastName, email } : null));
  };

  const updatePassword = async (_currentPassword: string, _newPassword: string): Promise<boolean> => {
    if (!user) return false;
    const accounts = loadAccounts();
    const key = user.email.toLowerCase();
    if (accounts[key] && accounts[key].password === _currentPassword) {
      accounts[key].password = _newPassword;
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
      return true;
    }
    return false;
  };

  const updateNotifications = (key: string, value: boolean) => {
    setUser((prev) =>
      prev
        ? {
            ...prev,
            notifications: { ...prev.notifications, [key]: value },
          }
        : null
    );
  };

  const getRecommendedAbility = (): string => {
    if (!user) return 'Writing & Expression';
    const sorted = [...user.cognitiveProfile].sort((a, b) => a.score - b.score);
    return sorted[0]?.name || 'Writing & Expression';
  };

  const getLevelName = (level: number): string => {
    return LEVEL_NAMES[level] || 'Beginner';
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isLoading,
        login,
        signUpWithEmail,
        signUpWithSocial,
        verifyEmail,
        logout,
        deleteAccount,
        setUserName,
        saveSegmentation,
        completeOnboarding,
        saveCognitiveProfile,
        skipAIConnection,
        completeSession,
        updatePersonalInfo,
        updatePassword,
        updateNotifications,
        getRecommendedAbility,
        hasTrainedToday,
        getLevelName,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

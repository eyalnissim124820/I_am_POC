export interface CognitiveAbility {
  name: string;
  score: number;
  level: 'At risk' | 'Moderate' | 'Stable';
  insight: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  authMethod: 'email' | 'google' | 'apple';
  isVerified: boolean;
  isOnboarded: boolean;
  profileType: 'generic' | 'analyzed';
  cognitiveProfile: CognitiveAbility[];
  lastAnalyzedDate: string | null;
  points: number;
  streakCount: number;
  lastTrainedDate: string | null;
  currentLevel: number;
  currentXP: number;
  xpToNextLevel: number;
  sessionsCompleted: number;
  segmentation: SegmentationData | null;
  notifications: NotificationPreferences;
}

export interface SegmentationData {
  aiTools: string[];
  usageFrequency: string;
  tasksOutsourced: string[];
  trainingGoal: string;
}

export interface NotificationPreferences {
  dailyReminder: boolean;
  streakAlerts: boolean;
  progressUpdates: boolean;
}

export interface TrainingSession {
  id: string;
  abilityName: string;
  interventionType: 'compositional' | 'retrieval' | 'voice';
  sessionLevel: 1 | 2 | 3;
  title: string;
  instruction: string;
  estimatedDuration: string;
  exercises: Exercise[];
}

export interface Exercise {
  id: string;
  type: 'scramble' | 'spell' | 'identify' | 'compose';
  prompt: string;
  correctAnswer?: string;
  timeLimit?: number;
  options?: string[];
}

export interface SessionResult {
  sessionId: string;
  abilityName: string;
  score: number;
  tier: 'strong' | 'mid' | 'low';
  pointsEarned: number;
  xpEarned: number;
  streakExtended: boolean;
  leveledUp: boolean;
  newLevel?: string;
}

export const COGNITIVE_ABILITIES = [
  'Writing & Expression',
  'Memory & Recall',
  'Math & Analytical Thinking',
  'Decision Making',
  'Social Connection',
  'Self-Expression',
] as const;

export const DEFAULT_COGNITIVE_PROFILE: CognitiveAbility[] = [
  { name: 'Writing & Expression', score: 50, level: 'Moderate', insight: '' },
  { name: 'Memory & Recall', score: 50, level: 'Moderate', insight: '' },
  { name: 'Math & Analytical Thinking', score: 50, level: 'Moderate', insight: '' },
  { name: 'Decision Making', score: 50, level: 'Moderate', insight: '' },
  { name: 'Social Connection', score: 50, level: 'Moderate', insight: '' },
  { name: 'Self-Expression', score: 50, level: 'Moderate', insight: '' },
];

// Color mapping for each cognitive area (tint, light, primary)
export const ABILITY_COLORS: Record<string, { tint: string; light: string; primary: string }> = {
  'Writing & Expression': { tint: '#FDE8DC', light: '#F0A882', primary: '#C85A30' },
  'Memory & Recall': { tint: '#DDE2F5', light: '#8BA0E8', primary: '#3A50C8' },
  'Math & Analytical Thinking': { tint: '#F5EACC', light: '#E8C878', primary: '#C89820' },
  'Decision Making': { tint: '#D5EDD8', light: '#80C898', primary: '#2A8A48' },
  'Social Connection': { tint: '#F5DCE8', light: '#E888A8', primary: '#C83A70' },
  'Self-Expression': { tint: '#D6EEF5', light: '#5BB8D4', primary: '#1A7A9A' },
};

export const LEVEL_NAMES: Record<number, string> = {
  1: 'Beginner',
  2: 'Consistent',
  3: 'Sharp',
  4: 'Focused',
  5: 'Resilient',
};

export const XP_THRESHOLDS: Record<number, number> = {
  1: 0,
  2: 100,
  3: 300,
  4: 600,
  5: 1000,
};

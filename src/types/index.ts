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
  'Writing & Spelling',
  'Decision-Making',
  'Memory & Learning',
  'Critical Thinking',
  'Problem Solving',
  'Self-Expression & Communication',
] as const;

export const DEFAULT_COGNITIVE_PROFILE: CognitiveAbility[] = [
  { name: 'Writing & Spelling', score: 50, level: 'Moderate', insight: '' },
  { name: 'Decision-Making', score: 50, level: 'Moderate', insight: '' },
  { name: 'Memory & Learning', score: 50, level: 'Moderate', insight: '' },
  { name: 'Critical Thinking', score: 50, level: 'Moderate', insight: '' },
  { name: 'Problem Solving', score: 50, level: 'Moderate', insight: '' },
  { name: 'Self-Expression & Communication', score: 50, level: 'Moderate', insight: '' },
];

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

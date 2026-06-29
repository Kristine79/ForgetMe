export interface UrgeEvent {
  id: string;
  timestamp: number;
  intensity: number; // 1-10
  trigger: string;
  emotion: string;
  whatHelped: string;
  notes?: string;
}

export interface JournalEntry {
  id: string;
  timestamp: number;
  emotion: string;
  trigger: string;
  whatNeeded: string; // e.g. closure, safety, validation
  notes: string;
}

export interface RealityCheckCard {
  id: string;
  cognitiveDistortion: string; // What I think / feel
  objectiveReality: string; // What is actually true
  isCustom?: boolean;
}

export interface SupportContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

export interface TriggerDomain {
  id: string;
  name: string;
  url: string; // e.g., 'https://instagram.com/ex'
  delaySeconds: number; // default 15
}

export interface PinSettings {
  isEnabled: boolean;
  pinHash: string; // Visual PIN visual lock
}

export interface ProtectionModeState {
  isActive: boolean;
  expiresAt: number | null; // Timestamp when it ends
  durationHours: number | null; // 1, 3, 24
}

export interface AntiRelapsePlan {
  id: string;
  createdAt: number;
  vulnerabilities: string[];
  blockerSteps: string[];
  safeAlternatives: string[];
  letterToSelf: string;
  aiAdvice?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: number | null;
  requirementType: "journal_count" | "streak_days" | "urge_intercepts" | "protection_mode";
  requirementValue: number;
}

export interface GamificationState {
  totalJournalEntries: number;
  totalUrgeIntercepts: number;
  currentStreak: number;
  longestStreak: number;
  lastActionTimestamp: number | null;
  unlockedAchievements: string[]; // IDs
}

export type AppTheme = "deep-ocean" | "forest" | "sunset" | "lavender" | "blueberry";

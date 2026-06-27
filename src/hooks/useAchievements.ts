import { useState, useCallback, useEffect, useRef } from "react";
import { Achievement } from "../components/AchievementCelebration/AchievementOverlay";
import { AchievementDetector } from "./achievementDetector";
import { db } from "./db";

interface AchievementState {
  lastStreakNotified: number;
  lastUrgeCountNotified: number;
  lastGardenHealthNotified: number;
  lastJournalCountNotified: number;
  lastLetterCountNotified: number;
  lastDaysWithoutUrgesNotified: number;
  lastActiveDaysNotified: number;
}

const STORAGE_KEY = "achievement_state";

export const useAchievements = () => {
  const [pendingAchievement, setPendingAchievement] = useState<Achievement | null>(null);
  const [state, setState] = useState<AchievementState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : getDefaultState();
    } catch {
      return getDefaultState();
    }
  });
  const checkTimeoutRef = useRef<NodeJS.Timeout>();

  function getDefaultState(): AchievementState {
    return {
      lastStreakNotified: 0,
      lastUrgeCountNotified: 0,
      lastGardenHealthNotified: 0,
      lastJournalCountNotified: 0,
      lastLetterCountNotified: 0,
      lastDaysWithoutUrgesNotified: 0,
      lastActiveDaysNotified: 0,
    };
  }

  const updateState = useCallback((newState: Partial<AchievementState>) => {
    setState((prev) => {
      const updated = { ...prev, ...newState };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        console.warn("Failed to save achievement state");
      }
      return updated;
    });
  }, []);

  // Check for streak milestone
  const checkStreakAchievement = useCallback(() => {
    const gardenState = db.getGardenState();
    const currentStreak = gardenState.currentStreak || 0;

    if (currentStreak !== state.lastStreakNotified) {
      const result = AchievementDetector.checkStreakMilestone(currentStreak);
      if (result.isAchieved && result.achievement) {
        const achievement: Achievement = {
          id: `streak-${currentStreak}`,
          type: "streak_milestone" as const,
          title: result.achievement.title,
          message: result.achievement.message,
          icon: (result.achievement.icon as any) || "fire",
          color: (result.achievement.color as any) || "purple",
          duration: 4500,
        };
        setPendingAchievement(achievement);
        updateState({ lastStreakNotified: currentStreak });
        return true;
      }
    }
    return false;
  }, [state.lastStreakNotified, updateState]);

  // Check for urge resistance milestones
  const checkUrgeAchievement = useCallback(() => {
    const urges = db.getUrges();
    const totalUrges = urges.length;

    if (totalUrges !== state.lastUrgeCountNotified) {
      const result = AchievementDetector.checkUrgeResistanceMilestone(
        totalUrges,
        state.lastUrgeCountNotified
      );
      if (result.isAchieved && result.achievement) {
        const achievement: Achievement = {
          id: `urge-${totalUrges}`,
          type: "urge_resisted" as const,
          title: result.achievement.title,
          message: result.achievement.message,
          icon: (result.achievement.icon as any) || "star",
          color: (result.achievement.color as any) || "green",
          duration: 4500,
        };
        setPendingAchievement(achievement);
        updateState({ lastUrgeCountNotified: totalUrges });
        return true;
      }
    }
    return false;
  }, [state.lastUrgeCountNotified, updateState]);

  // Check for first journal entry
  const checkFirstJournal = useCallback(() => {
    const journal = db.getJournal();
    const journalCount = journal.length;

    if (journalCount > state.lastJournalCountNotified && journalCount === 1) {
      const result = AchievementDetector.checkFirstJournalEntry(
        journalCount,
        state.lastJournalCountNotified
      );
      if (result.isAchieved && result.achievement) {
        const achievement: Achievement = {
          id: "first-journal",
          type: "first_journal" as const,
          title: result.achievement.title,
          message: result.achievement.message,
          icon: (result.achievement.icon as any) || "heart",
          color: (result.achievement.color as any) || "rose",
          duration: 4500,
        };
        setPendingAchievement(achievement);
        updateState({ lastJournalCountNotified: journalCount });
        return true;
      }
    }
    return false;
  }, [state.lastJournalCountNotified, updateState]);

  // Check for garden milestones
  const checkGardenAchievement = useCallback(() => {
    const gardenState = db.getGardenState();
    const health = gardenState.health || 0;

    if (health !== state.lastGardenHealthNotified) {
      const result = AchievementDetector.checkGardenMilestone(
        health,
        state.lastGardenHealthNotified
      );
      if (result.isAchieved && result.achievement) {
        const achievement: Achievement = {
          id: `garden-${health}`,
          type: "garden_milestone" as const,
          title: result.achievement.title,
          message: result.achievement.message,
          icon: (result.achievement.icon as any) || "award",
          color: (result.achievement.color as any) || "green",
          duration: 4500,
        };
        setPendingAchievement(achievement);
        updateState({ lastGardenHealthNotified: health });
        return true;
      }
    }
    return false;
  }, [state.lastGardenHealthNotified, updateState]);

  // Check for days without urges
  const checkCleanStreakAchievement = useCallback(() => {
    const urges = db.getUrges();
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;

    // Find the longest gap without urges
    let maxDaysWithoutUrges = 0;
    let lastUrgeTime = now;

    // Sort urges by timestamp
    const sortedUrges = [...urges].sort((a, b) => b.timestamp - a.timestamp);

    if (sortedUrges.length > 0) {
      lastUrgeTime = sortedUrges[0].timestamp;
    }

    const daysSinceLastUrge = Math.floor((now - lastUrgeTime) / oneDayMs);
    maxDaysWithoutUrges = daysSinceLastUrge;

    if (maxDaysWithoutUrges !== state.lastDaysWithoutUrgesNotified) {
      const result = AchievementDetector.checkCleanStreak(
        maxDaysWithoutUrges,
        state.lastDaysWithoutUrgesNotified
      );
      if (result.isAchieved && result.achievement) {
        const achievement: Achievement = {
          id: `clean-streak-${maxDaysWithoutUrges}`,
          type: "urge_resisted" as const,
          title: result.achievement.title,
          message: result.achievement.message,
          icon: (result.achievement.icon as any) || "sparkles",
          color: (result.achievement.color as any) || "purple",
          duration: 4500,
        };
        setPendingAchievement(achievement);
        updateState({ lastDaysWithoutUrgesNotified: maxDaysWithoutUrges });
        return true;
      }
    }
    return false;
  }, [state.lastDaysWithoutUrgesNotified, updateState]);

  // Main achievement check function
  const checkAllAchievements = useCallback(() => {
    // Check in order of priority (don't show multiple at once)
    if (checkStreakAchievement()) return;
    if (checkUrgeAchievement()) return;
    if (checkFirstJournal()) return;
    if (checkGardenAchievement()) return;
    if (checkCleanStreakAchievement()) return;
  }, [
    checkStreakAchievement,
    checkUrgeAchievement,
    checkFirstJournal,
    checkGardenAchievement,
    checkCleanStreakAchievement,
  ]);

  // Set up periodic checks
  useEffect(() => {
    // Check immediately on mount
    checkAllAchievements();

    // Set up periodic checks every 30 seconds
    checkTimeoutRef.current = setInterval(() => {
      checkAllAchievements();
    }, 30000);

    return () => {
      if (checkTimeoutRef.current) {
        clearInterval(checkTimeoutRef.current);
      }
    };
  }, [checkAllAchievements]);

  const handleAchievementComplete = useCallback(() => {
    setPendingAchievement(null);
  }, []);

  return {
    pendingAchievement,
    onAchievementComplete: handleAchievementComplete,
    checkAllAchievements,
  };
};

import { UrgeEvent } from "../types";

export interface AchievementCheckResult {
  isAchieved: boolean;
  achievement?: {
    type: string;
    title: string;
    message: string;
    icon: string;
    color: string;
  };
}

export class AchievementDetector {
  // Check for milestone achievements based on urges and data
  static checkStreakMilestone(currentStreak: number): AchievementCheckResult {
    const milestones = [1, 7, 14, 30, 50, 100, 365];

    if (milestones.includes(currentStreak)) {
      const messages: Record<number, { title: string; message: string }> = {
        1: {
          title: "🔥 First Day!",
          message: "You've taken the first step. Every day counts.",
        },
        7: {
          title: "🔥 One Week Strong!",
          message: "7 days of strength. You're building real momentum.",
        },
        14: {
          title: "🔥 Two Weeks!",
          message: "You're halfway through the hardest month. Keep going.",
        },
        30: {
          title: "🏆 One Month!",
          message:
            "A full month of no contact. You've proven you can do this.",
        },
        50: {
          title: "⭐ 50 Days!",
          message: "Your resilience is showing. This is real progress.",
        },
        100: {
          title: "🌟 100 Days!",
          message: "A hundred days. You're a warrior. This is incredible.",
        },
        365: {
          title: "👑 One Year!",
          message:
            "365 days of healing. You've rebuilt yourself. You're unstoppable.",
        },
      };

      const data = messages[currentStreak];
      return {
        isAchieved: true,
        achievement: {
          type: "streak_milestone",
          title: data.title,
          message: data.message,
          icon: currentStreak >= 100 ? "trophy" : "fire",
          color: currentStreak >= 50 ? "amber" : "rose",
        },
      };
    }

    return { isAchieved: false };
  }

  // Check for protection mode activation
  static checkProtectionModeActivated(
    wasInactive: boolean,
    isNowActive: boolean
  ): AchievementCheckResult {
    if (!wasInactive && isNowActive) {
      return {
        isAchieved: true,
        achievement: {
          type: "protection_mode",
          title: "🛡️ Shield Activated",
          message:
            "You chose protection. Smart move. Ride this wave of strength.",
          icon: "zap",
          color: "blue",
        },
      };
    }
    return { isAchieved: false };
  }

  // Check for first journal entry
  static checkFirstJournalEntry(
    journalCount: number,
    previousCount: number
  ): AchievementCheckResult {
    if (previousCount === 0 && journalCount === 1) {
      return {
        isAchieved: true,
        achievement: {
          type: "first_journal",
          title: "📖 You Started Writing",
          message:
            "Journaling is healing. Your future self will thank you for this.",
          icon: "heart",
          color: "rose",
        },
      };
    }
    return { isAchieved: false };
  }

  // Check for urge resistance milestones
  static checkUrgeResistanceMilestone(
    totalUrgesResisted: number,
    previousTotal: number
  ): AchievementCheckResult {
    const milestones = [1, 5, 10, 25, 50, 100, 250, 500];

    if (
      milestones.includes(totalUrgesResisted) &&
      previousTotal < totalUrgesResisted
    ) {
      const messages: Record<number, { title: string; message: string }> = {
        1: {
          title: "💪 First Urge Resisted",
          message: "You felt it and didn't act. That's the whole battle.",
        },
        5: {
          title: "💪 5 Urges Conquered",
          message: "You're building neural pathways of strength.",
        },
        10: {
          title: "🔥 10 Times You Held Strong",
          message: "This is proof that you can say no.",
        },
        25: {
          title: "⭐ 25 Victories",
          message: "You're not the person who gives in anymore.",
        },
        50: {
          title: "🌟 50 Times You Won",
          message:
            "Fifty moments where you chose yourself over the urge. Incredible.",
        },
        100: {
          title: "👑 100 Urges Resisted",
          message:
            "You've proven you're stronger than any impulse. You're a force.",
        },
        250: {
          title: "🏆 250 Victories",
          message:
            "A quarter thousand times you chose healing over pain. Legend.",
        },
        500: {
          title: "👑 500 Times!",
          message:
            "Five hundred moments of saying no. You've transcended this.",
        },
      };

      const data = messages[totalUrgesResisted];
      return {
        isAchieved: true,
        achievement: {
          type: "urge_resisted",
          title: data.title,
          message: data.message,
          icon: totalUrgesResisted >= 100 ? "trophy" : "star",
          color: totalUrgesResisted >= 250 ? "amber" : "green",
        },
      };
    }

    return { isAchieved: false };
  }

  // Check for garden growth milestone
  static checkGardenMilestone(
    gardenHealth: number,
    previousHealth: number
  ): AchievementCheckResult {
    const milestones = [25, 50, 75, 100];

    if (
      milestones.includes(gardenHealth) &&
      previousHealth < gardenHealth &&
      gardenHealth <= 100
    ) {
      const messages: Record<number, { title: string; message: string }> = {
        25: {
          title: "🌱 Your Garden is Growing",
          message: "Life is returning. You're healing.",
        },
        50: {
          title: "🌿 Garden is Flourishing",
          message: "You're halfway to full bloom. Keep tending to yourself.",
        },
        75: {
          title: "🌸 Almost in Full Bloom",
          message: "Your garden is nearly perfect. You're so close.",
        },
        100: {
          title: "🌺 Perfect Garden",
          message: "Your garden is in full bloom. You have healed.",
        },
      };

      const data = messages[gardenHealth];
      return {
        isAchieved: true,
        achievement: {
          type: "garden_milestone",
          title: data.title,
          message: data.message,
          icon: "leaf",
          color: "green",
        },
      };
    }

    return { isAchieved: false };
  }

  // Check for consecutive days without urges
  static checkCleanStreak(
    daysWithoutUrges: number,
    previousDays: number
  ): AchievementCheckResult {
    const milestones = [3, 7, 14, 21, 30];

    if (
      milestones.includes(daysWithoutUrges) &&
      previousDays < daysWithoutUrges
    ) {
      const messages: Record<number, { title: string; message: string }> = {
        3: {
          title: "✨ 3 Days Clean",
          message: "You're breaking the cycle. The urges are weakening.",
        },
        7: {
          title: "✨ One Week Clean",
          message: "No urges for a full week. Your mind is healing.",
        },
        14: {
          title: "✨ Two Weeks Urge-Free",
          message: "You're past the peak. It gets easier from here.",
        },
        21: {
          title: "✨ 21 Days of Peace",
          message: "Three weeks without the pull. You're free.",
        },
        30: {
          title: "✨ 30 Days Urge-Free",
          message:
            "A whole month without a single urge. You've transcended this.",
        },
      };

      const data = messages[daysWithoutUrges];
      return {
        isAchieved: true,
        achievement: {
          type: "clean_streak",
          title: data.title,
          message: data.message,
          icon: "sparkles",
          color: "purple",
        },
      };
    }

    return { isAchieved: false };
  }

  // Check for writing first letter to self
  static checkFirstLetterWritten(
    letterCount: number,
    previousCount: number
  ): AchievementCheckResult {
    if (previousCount === 0 && letterCount === 1) {
      return {
        isAchieved: true,
        achievement: {
          type: "first_letter",
          title: "💌 Letter Written",
          message:
            "You spoke to your future self with love. That's true healing.",
          icon: "heart",
          color: "rose",
        },
      };
    }
    return { isAchieved: false };
  }

  // Check for first reality check used
  static checkFirstRealityCheck(
    realityCheckCount: number,
    previousCount: number
  ): AchievementCheckResult {
    if (previousCount === 0 && realityCheckCount === 1) {
      return {
        isAchieved: true,
        achievement: {
          type: "first_reality_check",
          title: "👓 Reality Check Complete",
          message:
            "You questioned your thoughts. That's the path to freedom.",
          icon: "target",
          color: "blue",
        },
      };
    }
    return { isAchieved: false };
  }

  // Check for consistent daily engagement
  static checkConsecutiveDays(
    activeDays: number,
    previousDays: number
  ): AchievementCheckResult {
    const milestones = [7, 14, 21, 30, 60, 90];

    if (
      milestones.includes(activeDays) &&
      previousDays < activeDays
    ) {
      const messages: Record<number, { title: string; message: string }> = {
        7: {
          title: "📅 Week of Commitment",
          message: "Seven days of showing up for yourself.",
        },
        14: {
          title: "📅 Two Weeks Engaged",
          message: "You're building a healing ritual.",
        },
        21: {
          title: "📅 21-Day Habit",
          message: "This is becoming part of who you are.",
        },
        30: {
          title: "📅 Monthly Warrior",
          message: "30 days of dedication. You're unstoppable.",
        },
        60: {
          title: "⭐ 60 Days of Growth",
          message: "Two months of showing up. That's a lifetime achievement.",
        },
        90: {
          title: "👑 90 Days: You've Changed",
          message:
            "Three months. You're a different person now. Better. Stronger.",
        },
      };

      const data = messages[activeDays];
      return {
        isAchieved: true,
        achievement: {
          type: "consecutive_days",
          title: data.title,
          message: data.message,
          icon: activeDays >= 60 ? "trophy" : "star",
          color: activeDays >= 90 ? "amber" : "purple",
        },
      };
    }

    return { isAchieved: false };
  }
}

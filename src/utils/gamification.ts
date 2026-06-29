import { Achievement, GamificationState } from "../types";

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_entry",
    title: "Первый шаг",
    description: "Сделайте свою первую запись в дневнике.",
    icon: "🎓",
    unlockedAt: null,
    requirementType: "journal_count",
    requirementValue: 1,
  },
  {
    id: "journal_3",
    title: "Трилогия чувств",
    description: "Оформите 3 записи в дневнике.",
    icon: "📚",
    unlockedAt: null,
    requirementType: "journal_count",
    requirementValue: 3,
  },
  {
    id: "streak_3",
    title: "Так держать!",
    description: "Сохраняйте активность 3 дня подряд.",
    icon: "🔥",
    unlockedAt: null,
    requirementType: "streak_days",
    requirementValue: 3,
  },
  {
    id: "streak_7",
    title: "Неделя покоя",
    description: "Сохраняйте активность 7 дней подряд.",
    icon: "🌟",
    unlockedAt: null,
    requirementType: "streak_days",
    requirementValue: 7,
  },
  {
    id: "intercept_1",
    title: "Сила воли",
    description: "Успешно справьтесь с первым порывом.",
    icon: "🛡️",
    unlockedAt: null,
    requirementType: "urge_intercepts",
    requirementValue: 1,
  },
  {
    id: "intercept_5",
    title: "Мастер самоконтроля",
    description: "Справьтесь с 5 порывами.",
    icon: "🧘",
    unlockedAt: null,
    requirementType: "urge_intercepts",
    requirementValue: 5,
  },
  {
    id: "protection_active",
    title: "Под защитой",
    description: "Активируйте режим защиты на 24 часа.",
    icon: "🔒",
    unlockedAt: null,
    requirementType: "protection_mode",
    requirementValue: 24,
  },
];

export function checkAchievements(state: GamificationState): Achievement[] {
  return ACHIEVEMENTS.filter((achievement) => {
    // If already unlocked, skip
    if (state.unlockedAchievements.includes(achievement.id)) return false;

    switch (achievement.requirementType) {
      case "journal_count":
        return state.totalJournalEntries >= achievement.requirementValue;
      case "streak_days":
        return state.currentStreak >= achievement.requirementValue;
      case "urge_intercepts":
        return state.totalUrgeIntercepts >= achievement.requirementValue;
      default:
        return false;
    }
  });
}

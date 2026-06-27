import type { PlantSpecies, PlantType } from "../types/garden";

export const PLANT_SPECIES_INFO: Record<
  PlantSpecies,
  {
    nameRu: string;
    nameEn: string;
    meaning: string;
    emoji: string;
    unlockRequirement: number; // дней без срывов для разблокировки
    growthStages: Record<
      PlantType,
      { daysRequired: number; emoji: string; description: string }
    >;
  }
> = {
  lotus: {
    nameRu: "Лотос",
    nameEn: "Lotus",
    meaning:
      "Символ возрождения из грязи. Ты растёшь даже в самые тёмные времена.",
    emoji: "🪷",
    unlockRequirement: 0,
    growthStages: {
      seed: { daysRequired: 0, emoji: "🌰", description: "Семя в грязи" },
      sprout: {
        daysRequired: 3,
        emoji: "🌱",
        description: "Росток тянется к поверхности",
      },
      budding: {
        daysRequired: 7,
        emoji: "🌿",
        description: "Лист на поверхности воды",
      },
      blooming: {
        daysRequired: 14,
        emoji: "🪷",
        description: "Цветок раскрылся",
      },
      flourishing: {
        daysRequired: 30,
        emoji: "🌸",
        description: "Полное цветение",
      },
      wilted: {
        daysRequired: 0,
        emoji: "🥀",
        description: "Увял, но корень жив",
      },
    },
  },
  sunflower: {
    nameRu: "Подсолнух",
    nameEn: "Sunflower",
    meaning: "Ты поворачиваешься к свету. Твоя сила — в выборе фокуса.",
    emoji: "🌻",
    unlockRequirement: 5,
    growthStages: {
      seed: { daysRequired: 0, emoji: "🌰", description: "Маленькое семечко" },
      sprout: { daysRequired: 3, emoji: "🌱", description: "Первый росток" },
      budding: {
        daysRequired: 7,
        emoji: "🌿",
        description: "Стебель тянется вверх",
      },
      blooming: {
        daysRequired: 14,
        emoji: "🌻",
        description: "Золотой цветок",
      },
      flourishing: {
        daysRequired: 30,
        emoji: "🌟",
        description: "Сияющий подсолнух",
      },
      wilted: {
        daysRequired: 0,
        emoji: "🥀",
        description: "Опустил голову, но встанет",
      },
    },
  },
  lavender: {
    nameRu: "Лаванда",
    nameEn: "Lavender",
    meaning: "Ты культивируешь спокойствие внутри себя. Тишина — это сила.",
    emoji: "💜",
    unlockRequirement: 10,
    growthStages: {
      seed: { daysRequired: 0, emoji: "🌰", description: "Ароматное семя" },
      sprout: { daysRequired: 3, emoji: "🌱", description: "Нежный росток" },
      budding: {
        daysRequired: 7,
        emoji: "🌿",
        description: "Серебристые листья",
      },
      blooming: {
        daysRequired: 14,
        emoji: "💜",
        description: "Фиолетовое цветение",
      },
      flourishing: {
        daysRequired: 30,
        emoji: "💐",
        description: "Поле лаванды",
      },
      wilted: { daysRequired: 0, emoji: "🥀", description: "Запах остался" },
    },
  },
  oak_sapling: {
    nameRu: "Дуб",
    nameEn: "Oak",
    meaning: "Твоя сила растёт медленно, но становится несокрушимой.",
    emoji: "🌳",
    unlockRequirement: 20,
    growthStages: {
      seed: { daysRequired: 0, emoji: "🌰", description: "Жёлудь" },
      sprout: { daysRequired: 5, emoji: "🌱", description: "Крошечный дубок" },
      budding: {
        daysRequired: 10,
        emoji: "🌿",
        description: "Молодое деревце",
      },
      blooming: { daysRequired: 21, emoji: "🌳", description: "Крепкий дуб" },
      flourishing: {
        daysRequired: 45,
        emoji: "🏛️",
        description: "Вековой дуб",
      },
      wilted: {
        daysRequired: 0,
        emoji: "🍂",
        description: "Сбросил листья, ствол крепок",
      },
    },
  },
  cherry_blossom: {
    nameRu: "Сакура",
    nameEn: "Cherry Blossom",
    meaning:
      "Ты учишься ценить красоту каждого момента. Всё проходит — и это прекрасно.",
    emoji: "🌸",
    unlockRequirement: 14,
    growthStages: {
      seed: { daysRequired: 0, emoji: "🌰", description: "Косточка" },
      sprout: { daysRequired: 3, emoji: "🌱", description: "Первый листок" },
      budding: { daysRequired: 7, emoji: "🌿", description: "Ветка с почками" },
      blooming: {
        daysRequired: 14,
        emoji: "🌸",
        description: "Розовое облако",
      },
      flourishing: {
        daysRequired: 30,
        emoji: "🎀",
        description: "Полное цветение",
      },
      wilted: {
        daysRequired: 0,
        emoji: "🍃",
        description: "Лепестки опали, придёт весна",
      },
    },
  },
  cactus: {
    nameRu: "Кактус",
    nameEn: "Cactus",
    meaning:
      "Ты можешь процветать в самых суровых условиях. Твоя устойчивость вдохновляет.",
    emoji: "🌵",
    unlockRequirement: 7,
    growthStages: {
      seed: { daysRequired: 0, emoji: "🌰", description: "Крошечное семя" },
      sprout: { daysRequired: 3, emoji: "🌱", description: "Колючий малыш" },
      budding: {
        daysRequired: 7,
        emoji: "🌵",
        description: "Маленький кактус",
      },
      blooming: {
        daysRequired: 21,
        emoji: "🏜️",
        description: "Пустынный цветок",
      },
      flourishing: {
        daysRequired: 40,
        emoji: "🌟",
        description: "Цветущий кактус",
      },
      wilted: { daysRequired: 0, emoji: "🦔", description: "Сжался, но жив" },
    },
  },
};

// Какие виды открыты по умолчанию
export const DEFAULT_UNLOCKED_SPECIES: PlantSpecies[] = ["lotus"];

// Действия -> XP для сада
export const GARDEN_XP: Record<string, number> = {
  urge_surfed: 10,
  journal_written: 15,
  reality_check_done: 5,
  protection_activated: 20,
};

// Сколько XP нужно для нового уровня сада
export const GARDEN_LEVEL_XP = [
  0, 50, 120, 220, 350, 500, 700, 950, 1250, 1600,
];

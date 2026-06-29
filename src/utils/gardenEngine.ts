import type {
  GardenState,
  GardenPlant,
  GardenAction,
  GardenActionResult,
  GardenMilestone,
  PlantSpecies,
  PlantType,
} from "../types/garden";
import {
  PLANT_SPECIES_INFO,
  DEFAULT_UNLOCKED_SPECIES,
  GARDEN_XP,
  GARDEN_LEVEL_XP,
} from "../data/gardenPlants";

// Проверить, можно ли разблокировать новый вид растения
const getUnlockableSpecies = (
  currentStreak: number,
  unlockedSpecies: PlantSpecies[],
): PlantSpecies[] => {
  return (Object.keys(PLANT_SPECIES_INFO) as PlantSpecies[]).filter(
    (species) =>
      !unlockedSpecies.includes(species) &&
      currentStreak >= PLANT_SPECIES_INFO[species].unlockRequirement,
  );
};

// Определить следующую стадию роста
const getNextStage = (
  currentStage: PlantType,
  species: PlantSpecies,
): PlantType | null => {
  const stages: PlantType[] = [
    "seed",
    "sprout",
    "budding",
    "blooming",
    "flourishing",
  ];
  const currentIndex = stages.indexOf(currentStage);
  if (currentIndex === -1 || currentIndex === stages.length - 1) return null;
  return stages[currentIndex + 1];
};

// Рассчитать уровень сада
const calculateGardenLevel = (totalXP: number): number => {
  for (let i = GARDEN_LEVEL_XP.length - 1; i >= 0; i--) {
    if (totalXP >= GARDEN_LEVEL_XP[i]) return i + 1;
  }
  return 1;
};

export const processGardenAction = (
  action: GardenAction,
  state: GardenState,
): GardenActionResult => {
  const now = Date.now();
  let xpEarned = GARDEN_XP[action] || 0;
  let plant: GardenPlant | undefined;
  let newPlant: GardenPlant | undefined;
  let milestone: GardenMilestone | undefined;

  // Обработка срыва
  if (action === "relapse") {
    // Находим самое "процветающее" растение и увядаем его
    const flourishingPlant = state.plants
      .filter((p) => p.stage !== "wilted")
      .sort((a, b) => b.daysWithoutRelapse - a.daysWithoutRelapse)[0];

    if (flourishingPlant) {
      plant = {
        ...flourishingPlant,
        stage: "wilted",
        wiltedAt: now,
        daysWithoutRelapse: 0,
      };
    }
    return { plant, xpEarned: 0 };
  }

  // Для позитивных действий
  const activePlants = state.plants.filter((p) => p.stage !== "wilted");

  // Если есть активные растения — "поливаем" случайное
  if (activePlants.length > 0) {
    const targetPlant =
      activePlants[Math.floor(Math.random() * activePlants.length)];
    const newDaysWithoutRelapse = targetPlant.daysWithoutRelapse + 1;

    // Проверяем, не пора ли растению вырасти
    const speciesInfo = PLANT_SPECIES_INFO[targetPlant.species];
    const nextStage = getNextStage(targetPlant.stage, targetPlant.species);

    let newStage = targetPlant.stage;
    if (nextStage) {
      const daysRequired = speciesInfo.growthStages[nextStage].daysRequired;
      if (newDaysWithoutRelapse >= daysRequired) {
        newStage = nextStage;
        milestone = {
          type: "stage_up",
          title: `Растение выросло!`,
          message: `${speciesInfo.nameRu}: ${speciesInfo.growthStages[newStage].description}`,
          celebration: newStage === "blooming" ? "petals" : "fireflies",
        };
      }
    }

    // Восстановление увядшего растения (если это то же растение)
    if (targetPlant.stage === "wilted") {
      newStage = "sprout"; // восстанавливается до ростка
      milestone = {
        type: "stage_up",
        title: "Растение восстановлено! 🌱",
        message: "Даже после увядания можно начать заново. Это нормально.",
        celebration: "fireflies",
      };
    }

    plant = {
      ...targetPlant,
      stage: newStage,
      daysWithoutRelapse: newDaysWithoutRelapse,
      lastWateredAt: now,
      recoveryCount:
        targetPlant.stage === "wilted"
          ? targetPlant.recoveryCount + 1
          : targetPlant.recoveryCount,
    };
  }

  // Если нет активных растений — сажаем новое
  if (!plant && state.plants.length < 6) {
    const unlockedSpecies =
      state.unlockedSpecies.length > 0
        ? state.unlockedSpecies
        : DEFAULT_UNLOCKED_SPECIES;
    const randomSpecies =
      unlockedSpecies[Math.floor(Math.random() * unlockedSpecies.length)];

    newPlant = {
      id: `plant_${now}`,
      species: randomSpecies,
      stage: "seed",
      plantedAt: now,
      daysWithoutRelapse: 1,
      lastWateredAt: now,
      position: {
        x: 20 + Math.random() * 60, // % позиция в саду
        y: 30 + Math.random() * 50,
      },
      recoveryCount: 0,
    };
  }

  // Проверяем разблокировку новых видов
  const newUnlockableSpecies = getUnlockableSpecies(
    state.currentStreak,
    state.unlockedSpecies,
  );
  if (newUnlockableSpecies.length > 0) {
    milestone = {
      type: "species_unlocked",
      title: "Открыт новый вид! 🌿",
      message: `Теперь ты можешь вырастить: ${PLANT_SPECIES_INFO[newUnlockableSpecies[0]].nameRu} — ${PLANT_SPECIES_INFO[newUnlockableSpecies[0]].meaning}`,
      celebration: "rainbow",
    };
  }

  // Проверяем повышение уровня сада
  const totalXP =
    state.totalSuccessfulIntercepts + state.totalJournalEntries + xpEarned;
  const newLevel = calculateGardenLevel(totalXP);
  if (newLevel > state.gardenLevel) {
    milestone = {
      type: "level_up",
      title: `Сад уровня ${newLevel}! 🏆`,
      message: `Твой сад процветает. Уровень ${newLevel} — это ${GARDEN_LEVEL_XP[newLevel - 1]} собранных семян заботы о себе.`,
      celebration: "stars",
    };
  }

  return { plant, newPlant, milestone, xpEarned };
};

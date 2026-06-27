export type PlantType = 
  | 'seed'           // Семя (начало)
  | 'sprout'         // Росток (3 дня без срывов)
  | 'budding'        // Бутон (7 дней)
  | 'blooming'       // Цветущее (14 дней)
  | 'flourishing'    // Процветающее (30 дней)
  | 'wilted';        // Увядшее (после срыва, можно восстановить)

export type PlantSpecies = 
  | 'lotus'          // Лотос — символ возрождения
  | 'sunflower'      // Подсолнух — тянется к свету
  | 'lavender'       // Лаванда — спокойствие
  | 'oak_sapling'    // Дуб — сила
  | 'cherry_blossom' // Сакура — красота момента
  | 'cactus';        // Кактус — устойчивость

export interface GardenPlant {
  id: string;
  species: PlantSpecies;
  stage: PlantType;
  plantedAt: number;        // timestamp
  daysWithoutRelapse: number;
  lastWateredAt: number;    // timestamp последнего действия
  position: { x: number; y: number };
  wiltedAt?: number;        // когда завяло (если stage === 'wilted')
  recoveryCount: number;    // сколько раз восстановлено
}

export interface GardenState {
  plants: GardenPlant[];
  totalSuccessfulIntercepts: number;
  totalJournalEntries: number;
  longestStreak: number;
  currentStreak: number;
  unlockedSpecies: PlantSpecies[];
  gardenLevel: number;      // 1-10, растёт от активности
}

export type GardenAction = 
  | 'urge_surfed'           // Успешно преодолена тяга
  | 'journal_written'       // Написана запись в дневнике
  | 'reality_check_done'    // Пройдена карточка реальности
  | 'protection_activated'  // Включён режим защиты
  | 'relapse';              // Срыв (заход к бывшим)

export interface GardenActionResult {
  plant?: GardenPlant;
  newPlant?: GardenPlant;
  milestone?: GardenMilestone;
  xpEarned: number;
}

export interface GardenMilestone {
  type: 'new_plant' | 'stage_up' | 'species_unlocked' | 'level_up';
  title: string;
  message: string;
  celebration: 'petals' | 'fireflies' | 'rainbow' | 'stars';
}

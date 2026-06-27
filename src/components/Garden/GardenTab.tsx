import { useEffect, useState } from "react";
import { db, subscribe } from "../../utils/db";
import { GardenScene } from "./GardenScene";
import type {
  GardenState,
  GardenMilestone,
  PlantSpecies,
} from "../../types/garden";
import { Leaf, Award, BookHeart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PLANT_SPECIES_INFO } from "../../data/gardenPlants";

export default function GardenTab() {
  const { t } = useTranslation();
  const [garden, setGarden] = useState<GardenState>(db.getGardenState());
  const [milestone, setMilestone] = useState<GardenMilestone | undefined>();

  useEffect(() => {
    return subscribe("garden", () => {
      setGarden(db.getGardenState());
    });
  }, []);

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-zinc-800 dark:text-white flex items-center gap-2">
            <Leaf className="w-5 h-5 text-purple-500" />
            {t("Garden of Resilience", "Garden of Resilience")}
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            {t("Your progress blooms here.", "Your progress blooms here.")}{" "}
            Level {garden.gardenLevel}
          </p>
        </div>
      </div>

      <GardenScene plants={garden.plants} milestone={milestone} />

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-2xl p-4 border border-purple-100 dark:border-purple-800/50">
          <div className="flex items-center gap-2 mb-1">
            <Award className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <h3 className="font-semibold text-purple-800 dark:text-purple-300 text-sm">
              {t("Interventions", "Interventions")}
            </h3>
          </div>
          <p className="text-2xl font-bold text-purple-700 dark:text-purple-400">
            {garden.totalSuccessfulIntercepts}
          </p>
        </div>

        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-2xl p-4 border border-purple-100 dark:border-purple-800/50">
          <div className="flex items-center gap-2 mb-1">
            <BookHeart className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <h3 className="font-semibold text-purple-800 dark:text-purple-300 text-sm">
              {t("Journal Entries", "Journal Entries")}
            </h3>
          </div>
          <p className="text-2xl font-bold text-purple-700 dark:text-purple-400">
            {garden.totalJournalEntries}
          </p>
        </div>
      </div>

      {/* Легенда растений */}
      <div className="bg-white/50 dark:bg-zinc-800/50 rounded-2xl p-4 shadow-sm border border-zinc-200 dark:border-zinc-800">
        <h3 className="font-medium mb-3 text-sm text-zinc-800 dark:text-zinc-200">
          {t("Your plant collection", "Твоя коллекция растений")}
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {garden.unlockedSpecies.map((species) => {
            const info = PLANT_SPECIES_INFO[species];
            return (
              <div
                key={species}
                className="text-center p-2 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-800/30"
              >
                <div className="text-2xl">{info.emoji}</div>
                <div className="text-xs font-medium mt-1 text-zinc-700 dark:text-zinc-300">
                  {t(info.nameRu, info.nameRu)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Заблокированные */}
        {garden.unlockedSpecies.length <
          Object.keys(PLANT_SPECIES_INFO).length && (
          <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-700/50">
            <p className="text-xs text-zinc-500 mb-2">
              {t("Unlocks later:", "Откроются позже:")}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(PLANT_SPECIES_INFO) as PlantSpecies[])
                .filter((s) => !garden.unlockedSpecies.includes(s))
                .map((species) => (
                  <div
                    key={species}
                    className="text-center p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800/50 opacity-60 border border-zinc-200 dark:border-zinc-700/50"
                  >
                    <div className="text-2xl grayscale">🔒</div>
                    <div className="text-[10px] mt-1 text-zinc-500">
                      {PLANT_SPECIES_INFO[species].unlockRequirement}{" "}
                      {t("days", "дн.")}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Цитата дня */}
      <div className="text-center text-sm italic text-zinc-500 p-2 pb-4">
        "
        {t(
          "A garden doesn't grow in a day. Be patient with yourself.",
          "Сад не вырастает за один день. Будь терпелив к себе.",
        )}
        " 🌱
      </div>
    </div>
  );
}

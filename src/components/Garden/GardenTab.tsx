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
          <h2 className="text-2xl font-bold text-zinc-800 dark:text-white flex items-center gap-2">
            <Leaf strokeWidth={1.5} className="w-5 h-5 text-purple-500" />
            {t("Garden of Resilience", "Garden of Resilience")}
          </h2>
          <p className="text-base text-zinc-500 mt-1">
            {t("Your progress blooms here.", "Your progress blooms here.")}{" "}
            Level {garden.gardenLevel}
          </p>
        </div>
      </div>

      <GardenScene plants={garden.plants} milestone={milestone} />

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border-none p-4">
          <div className="flex items-center gap-2 mb-1">
            <Award className="w-4 h-4 text-purple-400 dark:text-purple-400" />
            <h3 className="font-semibold text-purple-800 dark:text-purple-300 text-base">
              {t("Interventions", "Interventions")}
            </h3>
          </div>
          <p className="text-3xl font-bold text-purple-700 dark:text-purple-400">
            {garden.totalSuccessfulIntercepts}
          </p>
        </div>

        <div className="bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border-none p-4">
          <div className="flex items-center gap-2 mb-1">
            <BookHeart className="w-4 h-4 text-purple-400 dark:text-purple-400" />
            <h3 className="font-semibold text-purple-800 dark:text-purple-300 text-base">
              {t("Journal Entries", "Journal Entries")}
            </h3>
          </div>
          <p className="text-3xl font-bold text-purple-700 dark:text-purple-400">
            {garden.totalJournalEntries}
          </p>
        </div>
      </div>

      {/* Легенда растений */}
      <div className="bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border-none p-4">
        <h3 className="font-medium mb-3 text-base text-zinc-200">
          {t("Your plant collection", "Твоя коллекция растений")}
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {garden.unlockedSpecies.map((species) => {
            const info = PLANT_SPECIES_INFO[species];
            return (
              <div
                key={species}
                className="text-center p-2 rounded-xl bg-[#0f0f0f] border-none shadow-inner"
              >
                <div className="text-3xl">{info.emoji}</div>
                <div className="text-sm font-medium mt-1 text-zinc-700 dark:text-zinc-400">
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
            <p className="text-sm text-zinc-500 mb-2">
              {t("Unlocks later:", "Откроются позже:")}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(PLANT_SPECIES_INFO) as PlantSpecies[])
                .filter((s) => !garden.unlockedSpecies.includes(s))
                .map((species) => (
                  <div
                    key={species}
                    className="text-center p-2 rounded-xl bg-[#0f0f0f] opacity-40 border-none shadow-inner"
                  >
                    <div className="text-3xl grayscale">🔒</div>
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
      <div className="text-center text-base italic text-zinc-500 p-2 pb-4">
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

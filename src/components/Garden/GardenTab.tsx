import { useEffect, useState } from 'react';
import { db, subscribe } from '../../utils/db';
import { GardenScene } from './GardenScene';
import type { GardenState, GardenMilestone, PlantSpecies } from '../../types/garden';
import { Leaf, Award, BookHeart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PLANT_SPECIES_INFO } from '../../data/gardenPlants';

export default function GardenTab() {
  const { t } = useTranslation();
  const [garden, setGarden] = useState<GardenState>(db.getGardenState());
  const [milestone, setMilestone] = useState<GardenMilestone | undefined>();

  useEffect(() => {
    return subscribe('garden', () => {
      setGarden(db.getGardenState());
    });
  }, []);

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Leaf className="w-5 h-5 text-emerald-500" />
            {t("Garden of Resilience", "Garden of Resilience")}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {t("Your progress blooms here.", "Your progress blooms here.")} Level {garden.gardenLevel}
          </p>
        </div>
      </div>

      <GardenScene plants={garden.plants} milestone={milestone} />

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4 border border-emerald-100 dark:border-emerald-800/50">
          <div className="flex items-center gap-2 mb-1">
            <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-semibold text-emerald-800 dark:text-emerald-300 text-sm">{t("Interventions", "Interventions")}</h3>
          </div>
          <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{garden.totalSuccessfulIntercepts}</p>
        </div>
        
        <div className="bg-sky-50 dark:bg-sky-900/20 rounded-xl p-4 border border-sky-100 dark:border-sky-800/50">
          <div className="flex items-center gap-2 mb-1">
            <BookHeart className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="font-semibold text-sky-800 dark:text-sky-300 text-sm">{t("Journal Entries", "Journal Entries")}</h3>
          </div>
          <p className="text-2xl font-bold text-sky-700 dark:text-sky-400">{garden.totalJournalEntries}</p>
        </div>
      </div>

      {/* Легенда растений */}
      <div className="bg-white/50 dark:bg-slate-800/50 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800">
        <h3 className="font-medium mb-3 text-sm text-slate-800 dark:text-slate-200">
          {t("Your plant collection", "Твоя коллекция растений")}
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {garden.unlockedSpecies.map(species => {
            const info = PLANT_SPECIES_INFO[species];
            return (
              <div key={species} className="text-center p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/30">
                <div className="text-2xl">{info.emoji}</div>
                <div className="text-xs font-medium mt-1 text-slate-700 dark:text-slate-300">{t(info.nameRu, info.nameRu)}</div>
              </div>
            );
          })}
        </div>
        
        {/* Заблокированные */}
        {garden.unlockedSpecies.length < Object.keys(PLANT_SPECIES_INFO).length && (
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700/50">
            <p className="text-xs text-slate-500 mb-2">
              {t("Unlocks later:", "Откроются позже:")}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(PLANT_SPECIES_INFO) as PlantSpecies[])
                .filter(s => !garden.unlockedSpecies.includes(s))
                .map(species => (
                  <div key={species} className="text-center p-2 rounded-lg bg-slate-100 dark:bg-slate-800/50 opacity-60 border border-slate-200 dark:border-slate-700/50">
                    <div className="text-2xl grayscale">🔒</div>
                    <div className="text-[10px] mt-1 text-slate-500">
                      {PLANT_SPECIES_INFO[species].unlockRequirement} {t("days", "дн.")}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Цитата дня */}
      <div className="text-center text-sm italic text-slate-500 p-2 pb-4">
        "{t("A garden doesn't grow in a day. Be patient with yourself.", "Сад не вырастает за один день. Будь терпелив к себе.")}" 🌱
      </div>
    </div>
  );
}

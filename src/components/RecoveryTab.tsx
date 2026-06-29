import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Timer, Trophy, Clock, Target, Calendar } from "lucide-react";
import { db, subscribe } from "../utils/db";

interface RecoveryTabProps {
  onNavigate?: (tab: any) => void;
}

export const RecoveryTab: React.FC<RecoveryTabProps> = ({ onNavigate }) => {
  const { t } = useTranslation();
  const [gardenState, setGardenState] = useState(db.getGardenState());
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const unsubscribe = subscribe("garden", () => {
      setGardenState(db.getGardenState());
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentStreakDays = gardenState.currentStreak || 0;
  const longestStreakDays = gardenState.longestStreak || 0;

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-20 pt-8 px-4">
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-brand/20 text-brand rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand/10">
          <Timer strokeWidth={1.5} className="w-8 h-8" />
        </div>
        <h2 className="text-3xl md:text-4xl font-display text-text-main mb-3 leading-[1.35]">
          {t("Recovery Timeline", "Таймер восстановления")}
        </h2>
        <p className="text-text-main/50 text-base font-sans leading-relaxed">
          {t(
            "Every second counts. Keep adding space.",
            "Каждая секунда важна. Увеличивайте дистанцию.",
          )}
        </p>
      </div>

      <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-8 text-center shadow-sm">
        <h3 className="text-text-main/40 font-bold uppercase tracking-widest text-xs mb-6 font-sans">
          {t("Current Clean Streak", "Текущий период без срывов")}
        </h3>
        <div className="flex items-center justify-center gap-4 text-text-main font-sans">
          <div className="flex flex-col items-center">
            <span className="text-5xl font-black">{currentStreakDays}</span>
            <span className="text-[10px] uppercase text-text-main/30 mt-2 font-bold tracking-wider">
              {t("Days", "Дни")}
            </span>
          </div>
          <span className="text-4xl text-text-main/10 pb-6">:</span>
          <div className="flex flex-col items-center">
            <span className="text-5xl font-black">
              {new Date(now).getHours().toString().padStart(2, "0")}
            </span>
            <span className="text-[10px] uppercase text-text-main/30 mt-2 font-bold tracking-wider">
              {t("Hours", "Часы")}
            </span>
          </div>
          <span className="text-4xl text-text-main/10 pb-6">:</span>
          <div className="flex flex-col items-center">
            <span className="text-5xl font-black">
              {new Date(now).getMinutes().toString().padStart(2, "0")}
            </span>
            <span className="text-[10px] uppercase text-text-main/30 mt-2 font-bold tracking-wider">
              {t("Minutes", "Минуты")}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none rounded-2xl p-5 flex flex-col items-center text-center">
          <Trophy className="w-6 h-6 text-brand mb-2" />
          <span className="text-3xl font-bold text-text-main">
            {longestStreakDays}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-text-main/30 font-bold mt-1">
            {t("Longest Streak", "Лучший рекорд")}
          </span>
        </div>

        <button 
          onClick={() => onNavigate?.("achievements")}
          className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none rounded-2xl p-5 flex flex-col items-center text-center hover:border-brand/50 transition-all cursor-pointer"
        >
          <Target className="w-6 h-6 text-brand mb-2" />
          <span className="text-3xl font-bold text-text-main">
            {gardenState.unlockedSpecies.length}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-text-main/30 font-bold mt-1">
            {t("Milestones Reached", "Достигнуто этапов")}
          </span>
        </button>
      </div>

      <div className="bg-brand/10 border border-brand/20 rounded-2xl p-4 mt-6 flex items-start gap-4">
        <Clock strokeWidth={1.5} className="w-5 h-5 text-brand shrink-0 mt-0.5" />
        <p className="text-base text-brand">
          {t(
            "Time is the ultimate boundary. Your brain is actively rewiring itself to process the detachment.",
            "Время — ваша главная граница. Ваш мозг активно перестраивается, чтобы пережить расставание.",
          )}
        </p>
      </div>
    </div>
  );
};

import React from "react";
import { useTranslation } from "react-i18next";
import { Timer, Clock } from "lucide-react";

interface RecoveryTabProps {
  onNavigate?: (tab: any) => void;
}

export const RecoveryTab: React.FC<RecoveryTabProps> = () => {
  const { t } = useTranslation();

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-20 pt-8 px-4">
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-brand/20 text-brand rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand/10">
          <Timer strokeWidth={1.5} className="w-8 h-8" />
        </div>
        <h2 className="text-3xl md:text-4xl font-display text-text-main mb-3 leading-[1.35]">
          {t("Recovery", "Восстановление")}
        </h2>
        <p className="text-text-main/50 text-base font-sans leading-relaxed">
          {t(
            "Take your time. There is no deadline for feeling better.",
            "Не торопите себя. У восстановления нет дедлайна.",
          )}
        </p>
      </div>

      <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-8 text-center shadow-sm">
        <h3 className="text-text-main/40 font-bold uppercase tracking-widest text-xs mb-4 font-sans">
          {t("No Contact", "No Contact")}
        </h3>
        <p className="text-2xl font-display text-text-main mb-2">
          {t("No Contact timer is not started yet", "Отсчёт No Contact пока не запущен")}
        </p>
        <p className="text-sm text-text-main/50 leading-relaxed">
          {t(
            "Right now this screen doesn't track a No Contact timer.",
            "Сейчас этот экран не отслеживает таймер No Contact.",
          )}
        </p>
      </div>

      <div className="bg-brand/10 border border-brand/20 rounded-2xl p-4 mt-6 flex items-start gap-4">
        <Clock strokeWidth={1.5} className="w-5 h-5 text-brand shrink-0 mt-0.5" />
        <p className="text-base text-brand">
          {t(
            "A slip does not erase your progress. Support is still here.",
            "Срыв не стирает ваш прогресс. Поддержка всё равно рядом.",
          )}
        </p>
      </div>
    </div>
  );
};

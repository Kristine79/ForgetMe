import React from "react";
import { useTranslation } from "react-i18next";
import { Shield, BookOpen, Users } from "lucide-react";
import type { TriggerDomain, ProtectionModeState } from "../types";

interface HomeTabProps {
  triggers: TriggerDomain[];
  protection: ProtectionModeState;
  onTriggerClick: (url: string) => void;
  onNavigate: (tab: any) => void;
  countdownStr: string;
  onOpenSOS?: () => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  triggers,
  protection,
  onTriggerClick,
  onNavigate,
  countdownStr,
  onOpenSOS,
}) => {
  const { t } = useTranslation();
  void triggers;
  void onTriggerClick;

  const sosButton = (
    <button
      onClick={() => onOpenSOS?.()}
      className="w-full bg-brand/15 border border-brand/30 rounded-3xl p-5 text-left shadow-[4px_4px_10px_rgba(0,0,0,0.5)] hover:bg-brand/20 transition-colors cursor-pointer"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand/80 mb-2">
        {t("Need help right now?", "Нужна помощь прямо сейчас?")}
      </p>
      <h3 className="text-2xl font-display text-text-main leading-tight">
        {t("I feel like reaching out", "Мне тяжело / хочу написать")}
      </h3>
      <p className="text-sm text-text-main/60 mt-2 leading-relaxed">
        {t("Take a short pause first. No forms, no pressure.", "Сделай короткую паузу. Без форм и давления.")}
      </p>
    </button>
  );

  const secondaryActions = (
    <div>
      <h3 className="text-[11px] font-bold text-text-main/30 uppercase tracking-[0.1em] mb-3 px-1">
        {t("Support right now", "Поддержка прямо сейчас")}
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onNavigate("journal")}
          className="flex flex-col items-center justify-center p-4 rounded-2xl bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none hover:bg-bg-inner/80 transition-colors cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full bg-brand/10 text-brand flex items-center justify-center mb-2">
            <BookOpen strokeWidth={1.5} className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium text-text-main/60 text-center">
            {t("Journal", "Дневник")}
          </span>
        </button>

        <button
          onClick={() => onNavigate("support")}
          className="flex flex-col items-center justify-center p-4 rounded-2xl bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none hover:bg-bg-inner/80 transition-colors cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full bg-brand/10 text-brand flex items-center justify-center mb-2">
            <Users strokeWidth={1.5} className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium text-text-main/60 text-center">
            {t("Support Circle", "Круг поддержки")}
          </span>
        </button>
      </div>
    </div>
  );

  const protectionBanner = protection.isActive ? (
    <div className="bg-rose-500/10 border border-rose-500/20 rounded-3xl p-6 text-center shadow-[4px_4px_10px_rgba(0,0,0,0.5)]">
      <Shield strokeWidth={1.5} className="w-10 h-10 text-brand mx-auto mb-3" />
      <h3 className="text-rose-400 font-bold uppercase tracking-widest text-base mb-2">
        {t("Protection Mode Active", "Режим защиты активен")}
      </h3>
      <p className="text-text-main/50 text-sm mb-4">
        {t(
          "All trigger links are disabled. Sit with the feeling. It will pass.",
          "Триггерные ссылки отключены. Побудьте с этим чувством. Оно пройдёт.",
        )}
      </p>
      <p className="text-4xl font-black font-mono text-text-main tracking-widest">
        {countdownStr}
      </p>
    </div>
  ) : null;

  if (triggers.length === 0) {
    return (
      <div className="max-w-xl mx-auto space-y-6 pb-24 pt-8 px-4">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-display text-text-main mb-3 leading-[1.35]">
            {t("A calm place to pause", "Спокойное место для паузы")}
          </h2>
          <p className="text-text-main/50 text-base leading-relaxed">
            {t(
              "You don't have to do everything at once. Start with one small step.",
              "Не нужно делать всё сразу. Начните с одного маленького шага.",
            )}
          </p>
        </div>

        {sosButton}
        {protectionBanner}
        {secondaryActions}
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-24 pt-4 px-4">
      <div className="text-center">
        <h2 className="text-3xl md:text-4xl font-display text-text-main mb-2 leading-[1.35]">
          {t("Welcome back", "С возвращением")}
        </h2>
        <p className="text-text-main/50 text-base leading-relaxed">
          {t(
            "Take this moment gently. Support is here when you need it.",
            "Будьте бережны к себе. Поддержка рядом, когда она нужна.",
          )}
        </p>
      </div>

      {sosButton}
      {protectionBanner}
      {secondaryActions}
    </div>
  );
};

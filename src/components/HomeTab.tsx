import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Shield, BookOpen, Brain, AudioLines, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { Logo } from "./Logo";
import { CardOfTheDay } from "./CardDeck/CardOfTheDay";
import { cardDeckService } from "../services/cardDeckService";
import type { Card } from "../types/cardDeck";
import type { TriggerDomain, ProtectionModeState } from "../types";
import { db } from "../utils/db";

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
  const gardenState = db.getGardenState();
  const currentStreak = gardenState.currentStreak || 0;

  const [cardOfTheDay, setCardOfTheDay] = useState<Card | null>(null);

  useEffect(() => {
    const fetchCard = async () => {
      const state = await cardDeckService.getDeckState();
      if (state?.cardOfTheDay) {
        setCardOfTheDay(state.cardOfTheDay);
      }
    };
    fetchCard();
  }, []);

  if (triggers.length === 0) {
    return (
      <div className="max-w-xl mx-auto space-y-6 pb-20 pt-8 px-4">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand/20 text-brand rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield strokeWidth={1.5} className="w-8 h-8" />
          </div>
          <h2 className="text-3xl md:text-4xl font-display text-text-main mb-3 leading-[1.35] flex items-center justify-center gap-2">
            {t("Welcome to", "Добро пожаловать в")} 
            <Logo size="lg" className="inline-flex" />
          </h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            <div className="bg-orange-500/10 border border-orange-500/20 px-3 py-1 rounded-full flex items-center gap-1.5">
              <span className="text-orange-400 font-bold text-sm">{currentStreak} {t("day streak", "дней подряд")}</span>
            </div>
            <button 
              onClick={() => onNavigate("achievements")}
              className="bg-brand/10 border border-brand/20 px-3 py-1 rounded-full flex items-center gap-1.5 cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-brand" />
              <span className="text-brand font-bold text-sm">{t("Achievements", "Достижения")}</span>
            </button>
          </div>
          <p className="text-text-main/50 text-base leading-relaxed mt-4">
            {t(
              "Let's set up your safe space.",
              "Давайте настроим ваше безопасное пространство.",
            )}
          </p>
        </div>

        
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
        <div className="space-y-4">
          <button
            onClick={() => onNavigate("settings")}
            className="w-full bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-4 flex items-center gap-4 hover:border-brand/50 transition-colors text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-bg-inner flex items-center justify-center text-text-main/40 shrink-0">
              1
            </div>
            <div>
              <h3 className="font-display text-lg text-text-main leading-tight">
                {t("Add trigger domains", "Добавить триггерные домены")}
              </h3>
              <p className="text-sm font-sans text-text-main/30 mt-1.5 leading-relaxed">
                {t(
                  "List the social profiles you want to avoid checking.",
                  "Укажите соцсети, которые вы хотите перестать проверять.",
                )}
              </p>
            </div>
          </button>

          <button
            onClick={() => onNavigate("support")}
            className="w-full bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-4 flex items-center gap-4 hover:border-brand/50 transition-colors text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-bg-inner flex items-center justify-center text-text-main/40 shrink-0">
              2
            </div>
            <div>
              <h3 className="font-display text-lg text-text-main leading-tight">
                {t("Set up Support Circle", "Настроить круг поддержки")}
              </h3>
              <p className="text-sm font-sans text-text-main/30 mt-1.5 leading-relaxed">
                {t(
                  "Add trusted friends to contact in moments of weakness.",
                  "Добавьте близких людей для экстренной связи.",
                )}
              </p>
            </div>
          </button>

          <button
            onClick={() => onNavigate("insights")}
            className="w-full bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-4 flex items-center gap-4 hover:border-brand/50 transition-colors text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-bg-inner flex items-center justify-center text-text-main/40 shrink-0">
              3
            </div>
            <div>
              <h3 className="font-display text-lg text-text-main leading-tight">
                {t("Meet your AI Friend", "Познакомьтесь с AI Другом")}
              </h3>
              <p className="text-sm font-sans text-text-main/30 mt-1.5 leading-relaxed">
                {t(
                  "Get personalized support when you need it most.",
                  "Получите персональную поддержку в трудную минуту.",
                )}
              </p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-20 pt-4 px-4">
      {/* 1. Greeting & Streak */}
      <div className="text-center mb-6">
        <h2 className="text-3xl md:text-4xl font-display text-text-main mb-3 leading-[1.35]">
          {t("Welcome back", "С возвращением")}
        </h2>
        <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none text-sm font-bold uppercase tracking-wider">
          <div className="flex items-center gap-1.5 text-brand">
            <span>{currentStreak} {t("days", "дней")}</span>
          </div>
          <span className="text-zinc-400">
            {t("without checking", "без проверок")}
          </span>
        </div>
      </div>

      {/* SOS CTA */}
      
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

      {/* 2. Protection Mode Active (if applicable) */}
      {protection.isActive && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-3xl p-6 text-center shadow-[4px_4px_10px_rgba(0,0,0,0.5)]">
          <Shield strokeWidth={1.5} className="w-10 h-10 text-brand mx-auto mb-3" />
          <h3 className="text-rose-400 font-bold uppercase tracking-widest text-base mb-2">
            {t("Protection Mode Active")}
          </h3>
          <p className="text-text-main/50 text-sm mb-4">
            {t(
              "All trigger links are disabled. Sit with the feeling. It will pass.",
            )}
          </p>
          <p className="text-4xl font-black font-mono text-text-main tracking-widest">
            {countdownStr}
          </p>
        </div>
      )}

      {/* 3. Quick Actions */}
      <div>
        <h3 className="text-[11px] font-bold text-text-main/30 uppercase tracking-[0.1em] mb-3 px-1">
          {t("Quick Actions", "Быстрые действия")}
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => onNavigate("journal")}
            className="flex flex-col items-center justify-center p-4 rounded-2xl bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none hover:border-brand/50 hover:bg-bg-inner/80 transition-colors group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-brand/10 text-brand flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <BookOpen strokeWidth={1.5} className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-text-main/40">
              {t("Journal", "Дневник")}
            </span>
          </button>

          <button
            onClick={() => onNavigate("audio")}
            className="flex flex-col items-center justify-center p-4 rounded-2xl bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none hover:border-brand/50 hover:bg-bg-inner/80 transition-colors group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-brand/10 text-brand flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <AudioLines className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-text-main/40">
              {t("Audio", "Аудио")}
            </span>
          </button>

          <button
            onClick={() => onNavigate("insights")}
            className="flex flex-col items-center justify-center p-4 rounded-2xl bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none hover:border-brand/50 hover:bg-bg-inner/80 transition-colors group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-brand/10 text-brand flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Brain strokeWidth={1.5} className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-text-main/40">
              {t("Friend", "Друг")}
            </span>
          </button>
        </div>
      </div>

      {/* 4. Card of the Day Widget */}
      {cardOfTheDay && (
        <div>
          <div className="flex items-center justify-between mb-3 px-1 mt-6">
            <h3 className="text-[11px] font-bold text-text-main/30 uppercase tracking-[0.1em]">
              {t("Insight of the Day", "Карта дня")}
            </h3>
            <button
              onClick={() => onNavigate("cards")}
              className="text-sm text-brand hover:text-brand-dark font-medium cursor-pointer"
            >
              {t("View all", "Смотреть все")} &rarr;
            </button>
          </div>
          <CardOfTheDay
            card={cardOfTheDay}
            onView={() => onNavigate("cards")}
          />
        </div>
      )}

      {/* 5. Triggers List (Compact) */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-[11px] font-bold text-text-main/30 uppercase tracking-[0.1em]">
            {t("Boundary Triggers", "Триггеры-границы")}
          </h3>
        </div>
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none overflow-hidden divide-y divide-white/5">
          {triggers.length > 0 ? (
            triggers.slice(0, 3).map((triggerItem) => (
              <button
                key={triggerItem.id}
                onClick={() => onTriggerClick(triggerItem.url)}
                className={`w-full text-left p-4 transition-all flex items-center justify-between group ${
                  protection.isActive
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:bg-bg-inner/50 cursor-pointer"
                }`}
              >
                <div>
                  <p className="font-bold tracking-tight text-text-main text-base group-hover:text-brand transition-colors">
                    {triggerItem.name}
                  </p>
                  <p className="text-sm text-text-main/40 truncate max-w-[200px]">
                    {triggerItem.url}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand bg-brand/10 px-2 py-1 rounded">
                    + {triggerItem.delaySeconds}s
                  </span>
                </div>
              </button>
            ))
          ) : (
            <div className="p-6 text-center text-text-main/30 text-base">
              {t("No triggers added yet.", "Пока нет триггеров.")}
            </div>
          )}
        </div>
        {triggers.length > 3 && (
          <button
            onClick={() => onNavigate("settings")}
            className="w-full mt-3 text-center text-sm text-text-main/30 hover:text-text-main/50 cursor-pointer"
          >
            {t(
              "Manage all triggers in Settings",
              "Управление триггерами в Настройках",
            )}
          </button>
        )}
      </div>
    </div>
  );
};

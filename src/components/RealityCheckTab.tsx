import React, { useState, useEffect } from "react";
import {
  HelpCircle,
  Sparkles,
  BookOpen,
  Trash2,
  ShieldCheck,
  HelpCircle as QuestionIcon,
  PlusCircle,
  Eye,
  Lightbulb,
  MessageCircle,
  Shield,
  RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";
import { db, subscribe } from "../utils/db";
import { RealityCheckCard } from "../types";
import { processGardenAction } from "../utils/gardenEngine";

export default function RealityCheckTab() {
  const { t } = useTranslation();
  const [cards, setCards] = useState<RealityCheckCard[]>([]);
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);

  // New card form states
  const [lieInput, setLieInput] = useState<string>("");
  const [truthInput, setTruthInput] = useState<string>("");
  const [showAddForm, setShowAddForm] = useState<boolean>(false);

  useEffect(() => {
    setCards(db.getCards());
    return subscribe("cards", () => {
      setCards(db.getCards());
    });
  }, []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lieInput.trim() || !truthInput.trim()) return;

    db.saveCard({
      cognitiveDistortion: lieInput.trim(),
      objectiveReality: truthInput.trim(),
    });

    setLieInput("");
    setTruthInput("");
    setShowAddForm(false);
  };

  const handleDelete = (id: string) => {
    db.deleteCard(id);
    if (flippedCardId === id) setFlippedCardId(null);
  };

  return (
    <div
      className="max-w-4xl mx-auto space-y-8"
      id="reality-check-tab-container"
    >
      {/* Introduction Header */}
      <div className="bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-6 text-white text-center relative overflow-hidden">
        <h1 className="text-2xl md:text-3xl font-display text-white pt-2 leading-tight">
          {t("Breakup Reality Mirror", "Зеркало реальности")}
        </h1>
        <p className="text-zinc-400 text-sm md:text-base leading-relaxed mt-2 max-w-xl mx-auto text-center px-4">
          {t(
            "Grief edits your memories. It magnifies the good, ignores the friction, and tricks your brain into lies to seek contact. Use these cards to check your thinking.",
            "Горе редактирует ваши воспоминания. Оно преувеличивает хорошее, игнорирует проблемы и обманом заставляет мозг искать контакт. Используйте эти карточки для проверки своих мыслей.",
          )}
        </p>
        <div className="flex items-center justify-center gap-1.5 mt-3 text-[10px] text-purple-400/80 font-bold uppercase tracking-widest">
          <span>{t("Click any card below to flip it", "Нажми на любую карточку, чтобы перевернуть ее")}</span>
        </div>
      </div>

      {/* Custom Creation Trigger */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-4 py-2 bg-purple-500 hover:bg-purple-500 active:bg-purple-700 text-white font-medium rounded-2xl text-sm shadow-lg shadow-purple-500/15 transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          {showAddForm
            ? t("Close Form", "Close Form")
            : t("Write Custom Reality Check", "Write Custom Reality Check")}
        </button>
      </div>

      {/* Add Custom Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form
              onSubmit={handleCreate}
              className="bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 text-white space-y-4"
            >
              <h3 className="text-xl font-display text-purple-300 flex items-center gap-1.5 leading-[1.35]">
                <Sparkles strokeWidth={1.5} className="w-4 h-4" />{" "}
                {t(
                  "Add a Custom Breakup Thinking Trap",
                  "Add a Custom Breakup Thinking Trap",
                )}
              </h3>
              <p className="text-sm text-zinc-400">
                {t(
                  "Identify a recurring lie your brain tells you when you're lonely, and counter it with a grounded, non-judgmental truth.",
                  "Identify a recurring lie your brain tells you when you're lonely, and counter it with a grounded, non-judgmental truth.",
                )}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-sm text-zinc-500 font-semibold mb-1">
                    <MessageCircle strokeWidth={1.5} className="w-4 h-4 text-zinc-600" />
                    {t(
                      "What I Think / Feel (The Distortion)",
                      "Что я думаю / чувствую (Ложь)",
                    )}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={lieInput}
                    onChange={(e) => setLieInput(e.target.value)}
                    placeholder={t(
                      "e.g., 'If I don't check their Instagram right now, they'll completely forget I existed...'",
                      "e.g., 'Если я не проверю их Instagram прямо сейчас, они совсем забудут о моем существовании...'",
                    )}
                    className="w-full text-sm p-3 bg-[#0f0f0f] border border-zinc-800/60 rounded-2xl text-zinc-200 transition-colors focus:outline-none focus:border-purple-500 shadow-inner"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-sm text-zinc-500 font-semibold mb-1">
                    <Shield strokeWidth={1.5} className="w-4 h-4 text-purple-500" />
                    {t(
                      "What is Actually True (The Grounded Reality)",
                      "Что на самом деле правда (Реальность)",
                    )}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={truthInput}
                    onChange={(e) => setTruthInput(e.target.value)}
                    placeholder={t(
                      "e.g., 'They haven't forgotten me. But checking their profile won't make them remember me differently...'",
                      "e.g., 'Они не забыли меня. Но проверка их профиля не заставит их помнить меня иначе...'",
                    )}
                    className="w-full text-sm p-3 bg-[#0f0f0f] border border-zinc-800/60 rounded-2xl text-zinc-200 transition-colors focus:outline-none focus:border-purple-500 shadow-inner"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="submit"
                  className="w-full py-3 bg-purple-500 hover:bg-purple-600 active:bg-purple-700 rounded-2xl text-base font-bold shadow-lg shadow-purple-500/10 transition-all cursor-pointer"
                >
                  {t("Save Reality Card", "Сохранить карту реальности")}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 rounded-2xl text-sm font-semibold transition-colors cursor-pointer text-zinc-400"
                >
                  {t("Cancel", "Отмена")}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((card) => {
          const isFlipped = flippedCardId === card.id;
          return (
            <div
              key={card.id}
              className="perspective-1000 cursor-pointer group"
              onClick={() => {
                if (!isFlipped) {
                  // Only count when flipping to the truth
                  const gardenState = db.getGardenState();
                  const result = processGardenAction(
                    "reality_check_done",
                    gardenState,
                  );
                  db.updateGardenState(result);
                }
                setFlippedCardId(isFlipped ? null : card.id);
              }}
              id={`reality-card-${card.id}`}
            >
              <div
                className={`grid grid-cols-1 grid-rows-1 w-full transition-transform duration-700 transform-style-3d ${
                  isFlipped ? "rotate-y-180" : ""
                }`}
              >
                {/* FRONT SIDE: The Distortion (Lie) */}
                <div className="col-start-1 row-start-1 relative w-full backface-hidden bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-full text-[10px] text-red-400 font-black tracking-widest uppercase">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <MessageCircle strokeWidth={2} className="w-3 h-3" />
                      </motion.div>
                      {t("Breakup Lie", "Ложь о расставании")}
                    </span>
                    {card.isCustom && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(card.id);
                        }}
                        className="p-1.5 text-zinc-600 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                        title="Delete custom card"
                      >
                        <Trash2 strokeWidth={1.5} className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="my-8">
                    <p className="text-zinc-400 font-sans text-lg italic leading-relaxed text-justify px-1">
                      "{t(card.cognitiveDistortion, card.cognitiveDistortion)}"
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-purple-400/90 font-bold uppercase tracking-[0.15em] group-hover:text-purple-300 transition-colors">
                    <div className="flex items-center gap-1.5">
                      <RotateCcw strokeWidth={2} className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                      <span>{t("Tap to flip", "Нажми для проверки")}</span>
                    </div>
                  </div>
                </div>

                {/* BACK SIDE: The Grounded Truth */}
                <div className="col-start-1 row-start-1 relative w-full backface-hidden rotate-y-180 bg-[#1a1a1a] border border-purple-500/30 rounded-2xl p-6 flex flex-col shadow-lg shadow-purple-500/10">
                  <div className="flex items-start gap-3 mb-2 flex-1">
                    <div className="flex-1 min-w-0 flex flex-col justify-center h-full">
                      <span className="text-[10px] text-purple-400 font-black tracking-widest uppercase block mb-3">
                        {t("Grounded Reality", "Объективная реальность")}
                      </span>
                      <div className="flex-1 flex flex-col justify-center">
                        <p className="text-purple-100 text-base md:text-lg leading-relaxed text-justify font-sans">
                          {t(card.objectiveReality, card.objectiveReality)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center justify-between text-[10px] text-purple-400/60 font-bold uppercase tracking-widest">
                    <span>{t("Hold your boundary", "Держи границы")}</span>
                    <div className="flex items-center gap-1.5">
                      <RotateCcw strokeWidth={2} className="w-3 h-3" />
                      <span>{t("Flip back", "Назад")}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

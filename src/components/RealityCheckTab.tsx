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
        <h1 className="text-3xl font-bold tracking-tight pt-2 flex items-center justify-center gap-2">
          <motion.div
            animate={{ rotateY: [0, 180, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Eye strokeWidth={1.5} className="w-6 h-6 text-purple-400" />
          </motion.div>
          {t("Breakup Reality Mirror", "Зеркало реальности")}
        </h1>
        <p className="text-zinc-400 text-base leading-relaxed mt-2 max-w-xl mx-auto leading-relaxed">
          {t(
            "Grief edits your memories. It magnifies the good, ignores the friction, and tricks your brain into lies to seek contact. Use these cards to check your thinking.",
            "Grief edits your memories. It magnifies the good, ignores the friction, and tricks your brain into lies to seek contact. Use these cards to check your thinking.",
          )}
        </p>
        <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-zinc-500 font-bold uppercase tracking-widest">
          <Lightbulb strokeWidth={2} className="w-3 h-3 text-amber-500" />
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
              <h3 className="text-base font-semibold text-purple-300 flex items-center gap-1.5">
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

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-2xl text-sm font-semibold cursor-pointer"
                >
                  {t("Cancel", "Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-500 hover:bg-purple-500 rounded-2xl text-sm font-semibold shadow-md cursor-pointer"
                >
                  {t("Save Reality Card", "Save Reality Card")}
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
              className="relative h-[240px] perspective-1000 cursor-pointer group"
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
                className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                  isFlipped ? "rotate-y-180" : ""
                }`}
              >
                {/* FRONT SIDE: The Distortion (Lie) */}
                <div className="absolute inset-0 w-full h-full backface-hidden bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none/80 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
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

                  <div className="my-auto py-2">
                    <p className="text-zinc-400 font-medium text-lg italic leading-relaxed text-center px-2">
                      "{t(card.cognitiveDistortion, card.cognitiveDistortion)}"
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-500 font-bold uppercase tracking-[0.15em] group-hover:text-purple-400 transition-colors">
                    <div className="flex items-center gap-1.5">
                      <RotateCcw strokeWidth={2} className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                      <span>{t("Tap to flip", "Нажми для проверки")}</span>
                    </div>
                  </div>
                </div>

                {/* BACK SIDE: The Grounded Truth */}
                <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-[#0c0c0c] border border-purple-500/10 rounded-2xl p-6 flex flex-col justify-between shadow-[0_0_40px_rgba(168,85,247,0.03)]">
                  <div>
                    <span className="flex items-center gap-1.5 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full text-[10px] text-purple-400 font-black tracking-widest uppercase">
                      <Shield strokeWidth={2} className="w-3 h-3" />
                      {t("Grounded Reality", "Объективная реальность")}
                    </span>
                  </div>

                  <div className="my-auto py-2">
                    <p className="text-zinc-100 text-base leading-relaxed text-center font-medium">
                      {t(card.objectiveReality, card.objectiveReality)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-600 font-bold uppercase tracking-[0.15em]">
                    <span className="text-purple-500/60">
                      {t("Hold your boundary", "Держи границы")}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <RotateCcw strokeWidth={2} className="w-3.5 h-3.5" />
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

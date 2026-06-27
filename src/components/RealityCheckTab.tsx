import React, { useState, useEffect } from "react";
import {
  HelpCircle,
  Sparkles,
  BookOpen,
  Trash2,
  ShieldCheck,
  HelpCircle as QuestionIcon,
  PlusCircle,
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
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <BookOpen className="w-40 h-40" />
        </div>
        <div className="mx-auto bg-purple-500/10 text-purple-400 p-3.5 rounded-full w-14 h-14 flex items-center justify-center mb-4 border border-purple-500/20">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          {t("Breakup Reality Mirror 🪞", "Breakup Reality Mirror 🪞")}
        </h1>
        <p className="text-zinc-400 text-sm mt-2 max-w-xl mx-auto leading-relaxed">
          {t(
            "Grief edits your memories. It magnifies the good, ignores the friction, and tricks your brain into lies to seek contact. Use these cards to check your thinking.",
            "Grief edits your memories. It magnifies the good, ignores the friction, and tricks your brain into lies to seek contact. Use these cards to check your thinking.",
          )}
        </p>
        <p className="text-[11px] text-zinc-500 mt-2 font-mono italic">
          {t(
            "💡 Click any card below to flip it and expose the objective reality.",
            "💡 Click any card below to flip it and expose the objective reality.",
          )}
        </p>
      </div>

      {/* Custom Creation Trigger */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-4 py-2 bg-purple-500 hover:bg-purple-500 active:bg-purple-700 text-white font-medium rounded-2xl text-xs shadow-lg shadow-purple-500/15 transition-all cursor-pointer"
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
              <h3 className="text-sm font-semibold text-purple-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />{" "}
                {t(
                  "Add a Custom Breakup Thinking Trap",
                  "Add a Custom Breakup Thinking Trap",
                )}
              </h3>
              <p className="text-xs text-zinc-400">
                {t(
                  "Identify a recurring lie your brain tells you when you're lonely, and counter it with a grounded, non-judgmental truth.",
                  "Identify a recurring lie your brain tells you when you're lonely, and counter it with a grounded, non-judgmental truth.",
                )}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-500 font-semibold mb-1">
                    {t(
                      "💭 What I Think / Feel (The Distortion)",
                      "💭 What I Think / Feel (The Distortion)",
                    )}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={lieInput}
                    onChange={(e) => setLieInput(e.target.value)}
                    placeholder={t(
                      "e.g., 'If I don't check their Instagram right now, they'll completely forget I existed and move on next week.'",
                      "e.g., 'If I don't check their Instagram right now, they'll completely forget I existed and move on next week.'",
                    )}
                    className="w-full text-xs p-3 bg-[#0f0f0f] border border-zinc-800/60 rounded-2xl text-zinc-200 transition-colors focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-500 font-semibold mb-1">
                    {t(
                      "🛡️ What is Actually True (The Grounded Reality)",
                      "🛡️ What is Actually True (The Grounded Reality)",
                    )}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={truthInput}
                    onChange={(e) => setTruthInput(e.target.value)}
                    placeholder={t(
                      "e.g., 'They haven't forgotten me. But checking their profile won't make them remember me differently—it will only restart my own cycle of healing from day one.'",
                      "e.g., 'They haven't forgotten me. But checking their profile won't make them remember me differently—it will only restart my own cycle of healing from day one.'",
                    )}
                    className="w-full text-xs p-3 bg-[#0f0f0f] border border-zinc-800/60 rounded-2xl text-zinc-200 transition-colors focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-2xl text-xs font-semibold cursor-pointer"
                >
                  {t("Cancel", "Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-500 hover:bg-purple-500 rounded-2xl text-xs font-semibold shadow-md cursor-pointer"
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
                    <span className="bg-red-500/15 border border-red-500/25 px-2.5 py-0.5 rounded-full text-[10px] text-red-400 font-bold tracking-wider uppercase">
                      {t("💭 Breakup Lie", "💭 Breakup Lie")}
                    </span>
                    {card.isCustom && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(card.id);
                        }}
                        className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                        title="Delete custom card"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="my-auto py-2">
                    <p className="text-zinc-300 font-medium text-sm italic leading-relaxed">
                      "{t(card.cognitiveDistortion, card.cognitiveDistortion)}"
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-purple-400 font-semibold group-hover:text-purple-300 transition-colors">
                    <span>
                      {t(
                        "Double check with reality...",
                        "Double check with reality...",
                      )}
                    </span>
                    <span>{t("Tap to Flip 🔄", "Tap to Flip 🔄")}</span>
                  </div>
                </div>

                {/* BACK SIDE: The Grounded Truth */}
                <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-[#0f0f0f] border border-purple-900/40 rounded-2xl p-6 flex flex-col justify-between shadow-[0_0_20px_rgba(99,102,241,0.05)]">
                  <div>
                    <span className="bg-purple-500/15 border border-purple-500/25 px-2.5 py-0.5 rounded-full text-[10px] text-purple-400 font-bold tracking-wider uppercase">
                      {t("🛡️ Grounded Reality", "🛡️ Grounded Reality")}
                    </span>
                  </div>

                  <div className="my-auto py-2">
                    <p className="text-zinc-200 text-xs leading-relaxed">
                      {t(card.objectiveReality, card.objectiveReality)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-500 font-medium">
                    <span className="text-purple-400">
                      {t(
                        "Keep holding your boundary.",
                        "Keep holding your boundary.",
                      )}
                    </span>
                    <span>
                      {t(
                        "Tap to view distortion 🔄",
                        "Tap to view distortion 🔄",
                      )}
                    </span>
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

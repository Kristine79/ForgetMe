import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Smile,
  AlertCircle,
  Trash2,
  Tag,
  Calendar,
  Filter,
  HeartHandshake,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";
import { db, subscribe } from "../utils/db";
import { JournalEntry } from "../types";

import { processGardenAction } from "../utils/gardenEngine";

export default function JournalTab() {
  const { t } = useTranslation();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [emotion, setEmotion] = useState<string>("Loneliness");
  const [trigger, setTrigger] = useState<string>("");
  const [whatNeeded, setWhatNeeded] = useState<string>("Connection");
  const [notes, setNotes] = useState<string>("");

  // Filtering states
  const [search, setSearch] = useState<string>("");
  const [selectedEmotionFilter, setSelectedEmotionFilter] =
    useState<string>("All");

  const emotionsList = [
    t("Loneliness", "Loneliness"),
    t("Grief", "Grief"),
    t("Anger", "Anger"),
    t("Anxiety", "Anxiety"),
    t("Nostalgia", "Nostalgia"),
    t("FOMO", "FOMO"),
    t("Hopeful", "Hopeful"),
    t("Regret", "Regret"),
  ];
  const needsList = [
    t("Connection / Contact", "Connection / Contact"),
    t("Closure & Answers", "Closure & Answers"),
    t("Validation / Comfort", "Validation / Comfort"),
    t("Self-Compassion / Peace", "Self-Compassion / Peace"),
    t("Distraction", "Distraction"),
    t("Independence / Grounding", "Independence / Grounding"),
    t("Safety & Boundaring", "Safety & Boundaring"),
  ];

  useEffect(() => {
    setEntries(db.getJournals());
    return subscribe("journals", () => {
      setEntries(db.getJournals());
    });
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trigger || !notes) return;

    db.saveJournal({
      emotion,
      trigger,
      whatNeeded,
      notes,
    });

    const gardenState = db.getGardenState();
    const result = processGardenAction("journal_written", gardenState);
    db.updateGardenState(result);

    // Reset form
    setTrigger("");
    setNotes("");
    setWhatNeeded("Connection");
  };

  const handleDelete = (id: string) => {
    db.deleteJournal(id);
  };

  const filteredEntries = entries.filter((entry) => {
    const matchesSearch =
      entry.notes.toLowerCase().includes(search.toLowerCase()) ||
      entry.trigger.toLowerCase().includes(search.toLowerCase()) ||
      entry.whatNeeded.toLowerCase().includes(search.toLowerCase());

    const matchesEmotion =
      selectedEmotionFilter === "All" ||
      entry.emotion === selectedEmotionFilter;

    return matchesSearch && matchesEmotion;
  });

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl mx-auto"
      id="journal-tab-container"
    >
      {/* Left Column: Create Entry Form */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 text-white">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-purple-400" />
            <h2 className="text-xl font-bold tracking-tight">
              {t("Let It Out & Let It Go", "Выговориться и отпустить")}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mb-4">
            {t(
              "Your ex is not your counselor. Put your words, anger, and longing here where it is safe, secure, and stays on your phone.",
              "Your ex is not your counselor. Put your words, anger, and longing here where it is safe, secure, and stays on your phone.",
            )}
          </p>

          <form onSubmit={handleSave} className="space-y-4">
            {/* Emotion Selector */}
            <div>
              <label className="block text-xs text-zinc-400 font-medium mb-1.5">
                {t(
                  "What are you feeling right now?",
                  "What are you feeling right now?",
                )}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {emotionsList.map((emo) => (
                  <button
                    key={emo}
                    type="button"
                    onClick={() => setEmotion(emo)}
                    className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                      emotion === emo
                        ? "bg-purple-500/10 text-purple-300 border-purple-500/40 font-semibold"
                        : "bg-zinc-800/50 text-zinc-400 border-zinc-800 hover:bg-zinc-800"
                    }`}
                  >
                    {t(emo, emo)}
                  </button>
                ))}
              </div>
            </div>

            {/* Trigger Input */}
            <div>
              <label className="block text-xs text-zinc-400 font-medium mb-1">
                {t(
                  "What just triggered this urge or emotional wave?",
                  "What just triggered this urge or emotional wave?",
                )}
              </label>
              <input
                type="text"
                required
                value={trigger}
                onChange={(e) => setTrigger(e.target.value)}
                placeholder={t(
                  "e.g. Saw their car, Friday evening silence, saw an old souvenir",
                  "e.g. Saw their car, Friday evening silence, saw an old souvenir",
                )}
                className="w-full text-xs px-3 py-2 bg-[#0f0f0f] border border-zinc-800/60 rounded-2xl text-zinc-200 transition-colors focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* What you actually needed */}
            <div>
              <label className="block text-xs text-zinc-400 font-medium mb-1.5 flex items-center gap-1">
                <HeartHandshake className="w-3.5 h-3.5 text-rose-400" />{" "}
                {t(
                  "What core need does checking them fulfill?",
                  "What core need does checking them fulfill?",
                )}
              </label>
              <select
                value={whatNeeded}
                onChange={(e) => setWhatNeeded(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-zinc-800 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
              >
                {needsList.map((need) => (
                  <option key={need} value={need}>
                    {t(need, need)}
                  </option>
                ))}
              </select>
            </div>

            {/* The Raw Journal */}
            <div>
              <label className="block text-xs text-zinc-400 font-medium mb-1">
                {t(
                  "Write a letter to them (or yourself) that you will NEVER send:",
                  "Write a letter to them (or yourself) that you will NEVER send:",
                )}
              </label>
              <textarea
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t(
                  "Get all the raw, angry, heartbroken, or nostalgic thoughts out. Don't edit yourself. This stays local.",
                  "Get all the raw, angry, heartbroken, or nostalgic thoughts out. Don't edit yourself. This stays local.",
                )}
                className="w-full text-xs p-3 bg-[#0f0f0f] border border-zinc-800/60 rounded-2xl text-zinc-200 transition-colors focus:outline-none focus:border-purple-500"
                rows={6}
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-purple-500 hover:bg-purple-600 active:bg-purple-700 rounded-2xl text-xs font-semibold shadow-lg shadow-purple-500/10 transition-colors cursor-pointer"
            >
              {t(
                "Seal Entry into Local Journal 🔒",
                "Seal Entry into Local Journal 🔒",
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Right Column: Past Entries List */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-bold tracking-tight">
                {t("Local Archives ({{count}})", {
                  count: filteredEntries.length,
                  defaultValue: `Local Archives (${filteredEntries.length})`,
                })}
              </h2>
            </div>

            {/* Search Box */}
            <input
              type="text"
              placeholder={t("Search journals...", "Search journals...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="text-xs px-2.5 py-1.5 bg-zinc-800 border border-zinc-700/60 rounded-xl text-white max-w-[200px]"
            />
          </div>

          {/* Filters Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-zinc-800 mb-4 max-w-full">
            <Filter className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
            <button
              onClick={() => setSelectedEmotionFilter("All")}
              className={`px-2 py-0.5 rounded text-[10px] whitespace-nowrap ${
                selectedEmotionFilter === "All"
                  ? "bg-purple-500 text-white font-semibold"
                  : "bg-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              {t("All Emotions", "All Emotions")}
            </button>
            {emotionsList.map((emo) => (
              <button
                key={emo}
                onClick={() => setSelectedEmotionFilter(emo)}
                className={`px-2 py-0.5 rounded text-[10px] whitespace-nowrap ${
                  selectedEmotionFilter === emo
                    ? "bg-purple-500 text-white font-semibold"
                    : "bg-zinc-800 text-zinc-400 hover:text-white"
                }`}
              >
                {t(emo, emo)}
              </button>
            ))}
          </div>

          {/* Journal Entries List */}
          {filteredEntries.length === 0 ? (
            <div className="text-center py-16 text-zinc-500">
              <BookOpen className="w-10 h-10 mx-auto opacity-20 mb-3" />
              <p className="text-sm font-medium">
                {t(
                  "No archived journal entries found",
                  "No archived journal entries found",
                )}
              </p>
              <p className="text-xs mt-1">
                {t(
                  "Try clearing your filters or create your first entry on the left.",
                  "Try clearing your filters or create your first entry on the left.",
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              <AnimatePresence>
                {filteredEntries.map((entry) => (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-4 bg-zinc-800/80 border border-zinc-800/80 hover:border-zinc-800 rounded-2xl relative group transition-colors"
                  >
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="absolute top-4 right-4 p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Delete entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex flex-wrap items-center gap-2 mb-2 text-[10px] text-zinc-500">
                      <span className="bg-purple-500/10 text-purple-400 font-semibold px-2 py-0.5 rounded-full border border-purple-500/10">
                        {t(entry.emotion, entry.emotion)}
                      </span>
                      <span>•</span>
                      <span>
                        {new Date(entry.timestamp).toLocaleDateString(
                          undefined,
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs text-zinc-400 font-medium">
                        <span className="text-rose-400 font-semibold">
                          {t("Trigger:", "Trigger:")}
                        </span>{" "}
                        {t(entry.trigger, entry.trigger)}
                      </p>
                      <p className="text-xs text-zinc-400 font-medium">
                        <span className="text-purple-400 font-semibold">
                          {t("Underlying Craving:", "Underlying Craving:")}
                        </span>{" "}
                        {t(entry.whatNeeded, entry.whatNeeded)}
                      </p>
                      <div className="text-xs text-zinc-200 bg-zinc-900/40 p-3 rounded-xl border border-zinc-800/60 whitespace-pre-wrap leading-relaxed mt-2.5">
                        {entry.notes}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

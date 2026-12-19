import React, { useState, useEffect, useRef } from "react";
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
  const [emotion, setEmotion] = useState<string>("");
  const [trigger, setTrigger] = useState<string>("");
  const [whatNeeded, setWhatNeeded] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [draftNotice, setDraftNotice] = useState<{ mode: "create" | "edit"; editingId: string | null } | null>(null);
  const [draftMissingRecord, setDraftMissingRecord] = useState(false);
  const saveTimerRef = useRef<number | null>(null);
  const skipNextAutosaveRef = useRef(false);
  const latestDraftRef = useRef({ emotion: "", trigger: "", whatNeeded: "", notes: "", editingId: null as string | null });

  // Filtering states
  const [search, setSearch] = useState<string>("");
  const [selectedEmotionFilter, setSelectedEmotionFilter] =
    useState<string>("All");

  const emotionsList = [
    {
      id: "Loneliness",
      label: t("Loneliness", "Одиночество"),
      emoji: "🧘",
      prompt: t(
        "What part of your old routine do you miss most right now?",
        "По какой части вашей старой рутины вы сейчас скучаете больше всего?",
      ),
    },
    {
      id: "Grief",
      label: t("Grief", "Горе"),
      emoji: "🥀",
      prompt: t(
        "Allow yourself to name one thing that feels like a loss today.",
        "Назовите одну вещь, которая сегодня ощущается как невосполнимая потеря.",
      ),
    },
    {
      id: "Anger",
      label: t("Anger", "Гнев"),
      emoji: "🔥",
      prompt: t(
        "What boundary of yours was crossed? Write it without filtering.",
        "Какая ваша граница была нарушена? Пишите без цензуры.",
      ),
    },
    {
      id: "Anxiety",
      label: t("Anxiety", "Тревога"),
      emoji: "🌪️",
      prompt: t(
        "What is the 'worst case' your mind is painting? Let's look at it.",
        "Какой «худший сценарий» рисует ваш разум? Давайте взглянем на него.",
      ),
    },
    {
      id: "Nostalgia",
      label: t("Nostalgia", "Ностальгия"),
      emoji: "🕰️",
      prompt: t(
        "Is this a memory of reality, or a memory of a feeling? Describe the difference.",
        "Это воспоминание о реальности или воспоминание о чувстве? Опишите разницу.",
      ),
    },
    {
      id: "FOMO",
      label: t("FOMO", "Страх упущенного"),
      emoji: "📱",
      prompt: t(
        "What do you think you are missing out on? Is it real or imagined?",
        "Что, по-вашему, вы упускаете? Это реально или это воображение?",
      ),
    },
    {
      id: "Hopeful",
      label: t("Hopeful", "Надежда"),
      emoji: "🌱",
      prompt: t(
        "What is one small thing you can do for yourself today?",
        "Что вы можете сделать для себя сегодня, даже самое маленькое?",
      ),
    },
    {
      id: "Regret",
      label: t("Regret", "Сожаление"),
      emoji: "⏮️",
      prompt: t(
        "If you could give your past self one piece of kind advice, what would it be?",
        "Если бы вы могли дать себе в прошлом один добрый совет, что бы это было?",
      ),
    },
  ];

  const needsList = [
    t("Connection / Contact", "Связь / Контакт"),
    t("Closure & Answers", "Завершение и ответы"),
    t("Validation / Comfort", "Признание и утешение"),
    t("Self-Compassion / Peace", "Самосострадание и покой"),
    t("Distraction", "Отвлечение"),
    t("Independence / Grounding", "Независимость и заземление"),
    t("Safety & Boundaring", "Безопасность и границы"),
  ];

  useEffect(() => {
    setEntries(db.getJournals());
    const draft = db.getJournalDraft();
    if (draft && draft.version === 1 && (draft.notes?.trim() || draft.trigger?.trim() || draft.emotion?.trim())) {
      setDraftNotice({ mode: draft.mode === "edit" ? "edit" : "create", editingId: draft.editingId || null });
    }
    return subscribe("journals", () => {
      setEntries(db.getJournals());
    });
  }, []);

  const hasUnsavedInput = () => {
    return !!(emotion.trim() || trigger.trim() || notes.trim() || (whatNeeded && whatNeeded !== t("Connection / Contact", "Связь / Контакт")));
  };

  const cancelDraftTimer = () => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
  };

  const persistDraftNow = () => {
    const current = latestDraftRef.current;
    const draft = {
      version: 1,
      mode: current.editingId ? "edit" : "create",
      editingId: current.editingId || null,
      emotion: current.emotion,
      trigger: current.trigger,
      whatNeeded: current.whatNeeded,
      notes: current.notes,
      updatedAt: Date.now(),
    };
    const hasContent = !!(draft.emotion?.trim() || draft.trigger?.trim() || draft.notes?.trim());
    if (hasContent) db.saveJournalDraft(draft);
    else db.clearJournalDraft();
  };

  const restoreDraft = () => {
    const draft = db.getJournalDraft();
    if (!draft) { setDraftNotice(null); return; }
    if (draft.mode === "edit" && draft.editingId) {
      const exists = db.getJournals().some((j) => j.id === draft.editingId);
      if (!exists) {
        setDraftMissingRecord(true);
        return;
      }
      setEditingId(draft.editingId);
    } else {
      setEditingId(null);
    }
    skipNextAutosaveRef.current = true;
    setEmotion(draft.emotion || "");
    setTrigger(draft.trigger || "");
    setWhatNeeded(draft.whatNeeded || t("Connection / Contact", "Связь / Контакт"));
    setNotes(draft.notes || "");
    setDraftNotice(null);
  };

  const discardDraft = () => {
    cancelDraftTimer();
    db.clearJournalDraft();
    setDraftNotice(null);
    setDraftMissingRecord(false);
  };

  useEffect(() => {
    latestDraftRef.current = { emotion, trigger, whatNeeded, notes, editingId };
    if (skipNextAutosaveRef.current) {
      skipNextAutosaveRef.current = false;
      return;
    }
    cancelDraftTimer();
    saveTimerRef.current = window.setTimeout(() => {
      persistDraftNow();
    }, 500);
    return () => {
      cancelDraftTimer();
    };
  }, [emotion, trigger, whatNeeded, notes, editingId]);

  useEffect(() => {
    const onBeforeUnload = () => { persistDraftNow(); };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [emotion, trigger, whatNeeded, notes, editingId]);

  const resetForm = () => {
    setTrigger("");
    setNotes("");
    setWhatNeeded(t("Connection / Contact", "Связь / Контакт"));
    setEmotion("");
    setEditingId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trigger || !notes || isSaving) return;
    setIsSaving(true);
    try {
      if (editingId) {
        db.updateJournal(editingId, {
          emotion: emotion || t("Unspecified", "Не указано"),
          trigger,
          whatNeeded: whatNeeded || t("Unspecified", "Не указано"),
          notes,
        });
      } else {
        db.saveJournal({
          emotion: emotion || t("Unspecified", "Не указано"),
          trigger,
          whatNeeded: whatNeeded || t("Unspecified", "Не указано"),
          notes,
        });
        const gardenState = db.getGardenState();
        const result = processGardenAction("journal_written", gardenState);
        db.updateGardenState("journal_written", result);
      }
      cancelDraftTimer();
      db.clearJournalDraft();
      setDraftNotice(null);
      setDraftMissingRecord(false);
      resetForm();
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setEmotion(entry.emotion || "");
    setTrigger(entry.trigger || "");
    setWhatNeeded(entry.whatNeeded || t("Connection / Contact", "���� / ���⠪�"));
    setNotes(entry.notes || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (id: string) => {
    const ok = window.confirm(t("Delete this entry?", "Удалить эту запись?"));
    if (!ok) return;
    db.deleteJournal(id);
    if (editingId === id) {
      db.clearJournalDraft();
      setDraftNotice(null);
      setDraftMissingRecord(false);
      resetForm();
    }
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

  const currentEmotion = emotionsList.find(
    (e) => e.label === emotion || e.id === emotion,
  );

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl mx-auto"
      id="journal-tab-container"
    >
      {/* Left Column: Create Entry Form */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 text-text-main">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-2xl font-display text-text-main leading-[1.35]">
              {t("Let It Out & Let It Go", "Выговориться и отпустить")}
            </h2>
          </div>
          <p className="text-sm text-text-main/50 mb-4">
            {t(
              "Your ex is not your counselor. Put your words, anger, and longing here where it is safe, secure, and stays on your phone.",
              "Ваш бывший — не ваш психолог. Оставьте свои слова, гнев и тоску здесь, где это безопасно и остается только на вашем телефоне.",
            )}
          </p>

          {(draftNotice || draftMissingRecord) && (
            <div className="mb-4 rounded-2xl border border-brand/20 bg-brand/10 p-3 space-y-2">
              <p className="text-sm text-text-main">
                {draftMissingRecord
                  ? t("A draft for an edited entry was found, but the original entry no longer exists.", "Найден черновик редактирования, но исходная запись больше не существует.")
                  : t("An unsaved draft was found.", "Найден несохранённый черновик.")}
              </p>
              <div className="flex gap-2">
                {!draftMissingRecord && (
                  <button type="button" onClick={restoreDraft} className="px-3 py-1.5 rounded-xl bg-brand text-white text-xs font-semibold cursor-pointer">
                    {t("Restore", "Восстановить")}
                  </button>
                )}
                <button type="button" onClick={discardDraft} className="px-3 py-1.5 rounded-xl bg-bg-inner text-text-main text-xs font-semibold border border-white/10 cursor-pointer">
                  {t("Discard draft", "Удалить черновик")}
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-6">
            {/* Emotion Selector */}
            <div>
              <label className="block text-sm text-text-main/60 font-medium mb-3">
                {t(
                  "What are you feeling right now?",
                  "Что вы чувствуете прямо сейчас?",
                )}
              </label>
              <div className="flex flex-wrap gap-2">
                {emotionsList.map((emo) => (
                  <button
                    key={emo.id}
                    type="button"
                    onClick={() => setEmotion(emo.label)}
                    className={`px-3 py-1.5 rounded-xl text-sm border transition-all duration-300 flex items-center gap-1.5 ${
                      emotion === emo.label
                        ? "bg-brand text-white border-brand shadow-[0_0_15px_rgba(var(--accent-primary-rgb),0.4)] scale-105 font-bold"
                        : "bg-bg-inner border-bg-inner/50 text-text-main/40 hover:border-brand/50 hover:bg-bg-inner/80"
                    }`}
                  >
                    <span>{emo.emoji}</span>
                    <span>{emo.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Reflection Prompt (Contextual) */}
            <AnimatePresence mode="wait">
              {currentEmotion && (
                <motion.div
                  key={currentEmotion.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-brand/5 border-l-2 border-brand p-3 rounded-r-xl overflow-hidden"
                >
                  <p className="text-xs text-brand/80 italic">
                    {currentEmotion.prompt}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Trigger Input */}
            <div>
              <label className="block text-sm text-text-main/60 font-medium mb-3">
                {t(
                  "What just triggered this urge or emotional wave?",
                  "Что только что вызвало этот срыв или эмоциональную волну?",
                )}
              </label>
              <input
                type="text"
                required
                value={trigger}
                onChange={(e) => setTrigger(e.target.value)}
                placeholder={t(
                  "e.g. Saw their car, Friday evening silence, saw an old souvenir",
                  "напр. Увидел их машину, пятничная тишина, старый сувенир",
                )}
                className="w-full text-sm px-4 py-3 bg-bg-inner border border-white/5 rounded-2xl text-text-main transition-colors focus:outline-none focus:border-brand"
              />
            </div>

            {/* What you actually needed */}
            <div>
              <label className="block text-sm text-text-main/60 font-medium mb-3 flex items-center gap-1">
                {t(
                  "What core need does checking them fulfill?",
                  "Какую базовую потребность удовлетворяет их проверка?",
                )}
              </label>
              <select
                value={whatNeeded}
                onChange={(e) => setWhatNeeded(e.target.value)}
                className="w-full text-sm px-4 py-3 bg-bg-inner border border-white/5 rounded-2xl text-text-main focus:outline-none focus:border-brand"
              >
                {needsList.map((need) => (
                  <option key={need} value={need} className="bg-bg-card">
                    {t(need, need)}
                  </option>
                ))}
              </select>
            </div>

            {/* The Raw Journal */}
            <div>
              <label className="block text-sm text-text-main/60 font-medium mb-3">
                {t(
                  "Write a letter to them (or yourself) that you will NEVER send:",
                  "Напишите письмо им (или себе), которое вы НИКОГДА не отправите:",
                )}
              </label>
              <textarea
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t(
                  "Get all the raw, angry, heartbroken, or nostalgic thoughts out. Don't edit yourself. This stays local.",
                  "Выплесните все сырые, злые, разбитые или ностальгические мысли. Не редактируйте себя. Это останется здесь.",
                )}
                className="w-full text-sm p-4 bg-bg-inner border border-white/5 rounded-2xl text-text-main transition-colors focus:outline-none focus:border-brand"
                rows={6}
              />
            </div>

            <div className="flex gap-2 mt-2">
              {editingId && (
                <button
                  type="button"
                  onClick={() => { cancelDraftTimer(); db.clearJournalDraft(); setDraftNotice(null); setDraftMissingRecord(false); resetForm(); }}
                  className="flex-1 py-3.5 bg-bg-inner hover:bg-bg-inner/80 rounded-2xl text-sm font-semibold text-text-main border border-white/5 transition-all cursor-pointer"
                >
                  {t("Cancel", "Отмена")}
                </button>
              )}
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 py-3.5 bg-brand hover:bg-brand-dark active:scale-[0.98] disabled:opacity-60 rounded-2xl text-sm font-semibold text-white shadow-lg shadow-brand/20 transition-all cursor-pointer"
              >
                {isSaving
                  ? t("Saving...", "Сохранение...")
                  : editingId
                    ? t("Save changes", "Сохранить изменения")
                    : t("Save Entry to Journal", "Сохранить запись в дневник")}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right Column: Past Entries List */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 text-text-main">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-display text-text-main leading-[1.35]">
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
              className="text-sm px-2.5 py-1.5 bg-bg-inner border border-white/5 rounded-xl text-text-main max-w-[200px]"
            />
          </div>

          {/* Filters Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-white/5 mb-4 max-w-full">
            <Filter className="w-3.5 h-3.5 text-text-main/30 shrink-0" />
            <button
              onClick={() => setSelectedEmotionFilter("All")}
              className={`px-3 py-1 rounded-lg text-xs whitespace-nowrap ${
                selectedEmotionFilter === "All"
                  ? "bg-brand text-white font-semibold"
                  : "bg-bg-inner text-text-main/50 hover:text-text-main"
              }`}
            >
              {t("All Emotions", "All Emotions")}
            </button>
            {emotionsList.map((emo) => (
              <button
                key={emo.id}
                onClick={() => setSelectedEmotionFilter(emo.label)}
                className={`px-3 py-1 rounded-lg text-xs whitespace-nowrap ${
                  selectedEmotionFilter === emo.label
                    ? "bg-brand text-white font-semibold"
                    : "bg-bg-inner text-text-main/50 hover:text-text-main"
                }`}
              >
                {emo.label}
              </button>
            ))}
          </div>

          {/* Journal Entries List */}
          {filteredEntries.length === 0 ? (
            <div className="text-center py-16 text-text-main/30">
              <p className="text-sm font-bold uppercase tracking-wider">
                {t(
                  "No archived journal entries found",
                  "No archived journal entries found",
                )}
              </p>
              <p className="text-sm mt-1">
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
                    className="p-4 bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border border-white/5 relative group transition-colors hover:border-brand/30"
                  >
                    <div className="absolute top-4 right-4 flex items-center gap-1">
                      <button
                        onClick={() => handleEdit(entry)}
                        className="p-1.5 text-text-main/40 hover:text-brand hover:bg-brand/10 rounded-xl transition-colors cursor-pointer text-xs font-semibold"
                        title={t("Edit entry", "Редактировать")}
                      >
                        {t("Edit", "Ред.")}
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="p-1.5 text-text-main/40 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                        title={t("Delete entry", "Удалить запись")}
                      >
                        <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mb-2 text-[10px] text-text-main/40">
                      <span className="bg-brand/10 text-brand font-semibold px-2 py-0.5 rounded-full border border-brand/20 flex items-center gap-1">
                        <span>
                          {
                            emotionsList.find(
                              (e) =>
                                e.label === entry.emotion ||
                                e.id === entry.emotion,
                            )?.emoji
                          }
                        </span>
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
                      <p className="text-sm text-text-main/70 font-medium">
                        <span className="text-brand font-semibold">
                          {t("Trigger:", "Триггер:")}
                        </span>{" "}
                        {t(entry.trigger, entry.trigger)}
                      </p>
                      <p className="text-sm text-text-main/70 font-medium">
                        <span className="text-brand/60 font-semibold">
                          {t("Hidden Need:", "Скрытая потребность:")}
                        </span>{" "}
                        {t(entry.whatNeeded, entry.whatNeeded)}
                      </p>
                      <div className="text-sm text-text-main bg-bg-inner p-3 rounded-2xl border border-white/5 shadow-inner whitespace-pre-wrap leading-relaxed mt-2.5">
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

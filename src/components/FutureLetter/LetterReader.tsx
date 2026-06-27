import React, { useState, useEffect } from "react";
import type { FutureLetter } from "../../types/letters";
import { letterService } from "../../services/letterService";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";

interface LetterReaderProps {
  letter: FutureLetter;
  onClose: () => void;
}

const REACTION_EMOJIS = ["❤️", "😭", "😊", "🌟", "💪", "🫂", "😌", "🔥"];

export const LetterReader: React.FC<LetterReaderProps> = ({
  letter,
  onClose,
}) => {
  const { t } = useTranslation();
  const [isRevealed, setIsRevealed] = useState(false);
  const [showReaction, setShowReaction] = useState(false);
  const [selectedReaction, setSelectedReaction] = useState<string>("");
  const [reflection, setReflection] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsRevealed(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleReaction = async () => {
    setIsSaving(true);
    try {
      await letterService.markAsRead(letter.id, selectedReaction, reflection);
      onClose();
    } catch (error) {
      console.error("Failed to save reaction:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const daysAgo = Math.floor(
    (Date.now() - letter.writtenAt) / (24 * 60 * 60 * 1000),
  );

  return (
    <div className="fixed inset-0 bg-zinc-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {!isRevealed ? (
          <div className="text-center animate-pulse">
            <div className="text-8xl mb-4">✉️</div>
            <p className="text-white text-xl font-medium">
              {t("Opening letter...", "Открываю письмо...")}
            </p>
          </div>
        ) : !showReaction ? (
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl max-h-[80vh] overflow-y-auto animate-scale-in relative border border-zinc-200 dark:border-zinc-700 shadow-xl">
            {letter.isRead && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X strokeWidth={1.5} className="w-5 h-5" />
              </button>
            )}
            <div className="text-center mb-6">
              <div className="inline-block bg-purple-100 dark:bg-purple-900/50 rounded-full px-3 py-1 text-sm text-purple-600 dark:text-purple-300 font-medium">
                📅 {t("Written", "Написано")} {daysAgo}{" "}
                {t("days ago", "дней назад")}
              </div>
              <p className="text-sm text-zinc-400 mt-2">
                {new Date(letter.writtenAt).toLocaleDateString()}
              </p>
            </div>

            <div className="prose dark:prose-invert max-w-none">
              <h2 className="text-2xl font-bold text-center text-purple-700 dark:text-purple-300 mb-4">
                {letter.title}
              </h2>
              <div className="text-zinc-700 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed">
                {letter.content}
              </div>
            </div>

            {!letter.isRead && (
              <>
                <div className="my-6 border-t border-dashed border-zinc-200 dark:border-zinc-700" />
                <div className="text-center">
                  <p className="text-base text-zinc-500 dark:text-zinc-400 mb-4">
                    {t(
                      "How do you feel after reading this letter?",
                      "Как ты себя чувствуешь, прочитав это письмо?",
                    )}
                  </p>
                  <button
                    onClick={() => setShowReaction(true)}
                    className="py-2.5 px-6 rounded-2xl font-medium text-white bg-purple-500/10   hover: hover: transition-colors"
                  >
                    {t("Share reaction", "Поделиться реакцией")}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl animate-scale-in border border-zinc-200 dark:border-zinc-700 shadow-xl">
            <h3 className="text-2xl font-bold tracking-tight text-center mb-4 text-zinc-200">
              {t("Your reaction ✨", "Твоя реакция ✨")}
            </h3>

            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {REACTION_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setSelectedReaction(emoji)}
                  className={`text-4xl p-2 rounded-2xl transition-all ${
                    selectedReaction === emoji
                      ? "bg-purple-100 dark:bg-purple-900/50 scale-125 ring-2 ring-purple-400"
                      : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>

            <div className="mb-6">
              <label className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-2 block">
                {t(
                  "What do you want to say to yourself right now?",
                  "Что ты хочешь сказать себе сейчас?",
                )}
              </label>
              <textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder={t(
                  "e.g. 'I am proud of how far I've come'",
                  "Например: 'Я горжусь тем, как далеко я зашла'",
                )}
                rows={3}
                className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 text-base"
              />
            </div>

            <button
              onClick={handleReaction}
              disabled={isSaving || !selectedReaction}
              className="w-full py-3 rounded-2xl font-medium bg-purple-500 hover:bg-purple-500 text-white disabled:opacity-50 transition-colors"
            >
              {t("Save reaction", "Сохранить реакцию")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

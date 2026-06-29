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
    <div className="fixed inset-0 bg-bg-main/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {!isRevealed ? (
          <div className="text-center animate-pulse">
            <div className="text-8xl mb-4">✉️</div>
            <p className="text-text-main text-xl font-medium">
              {t("Opening letter...", "Открываю письмо...")}
            </p>
          </div>
        ) : !showReaction ? (
          <div className="bg-bg-card p-6 rounded-2xl max-h-[80vh] overflow-y-auto animate-scale-in relative border border-white/5 shadow-xl">
            {letter.isRead && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-text-main/40 hover:text-text-main cursor-pointer"
              >
                <X strokeWidth={1.5} className="w-5 h-5" />
              </button>
            )}
            <div className="text-center mb-6">
              <div className="inline-block bg-brand/20 rounded-full px-3 py-1 text-sm text-brand font-medium">
                📅 {t("Written", "Написано")} {daysAgo}{" "}
                {t("days ago", "дней назад")}
              </div>
              <p className="text-sm text-text-main/30 mt-2">
                {new Date(letter.writtenAt).toLocaleDateString()}
              </p>
            </div>

            <div className="prose prose-invert max-w-none">
              <h2 className="text-2xl font-bold text-center text-brand mb-4">
                {letter.title}
              </h2>
              <div className="text-text-main/80 whitespace-pre-wrap leading-relaxed">
                {letter.content}
              </div>
            </div>

            {!letter.isRead && (
              <>
                <div className="my-6 border-t border-dashed border-white/5" />
                <div className="text-center">
                  <p className="text-base text-text-main/50 mb-4">
                    {t(
                      "How do you feel after reading this letter?",
                      "Как ты себя чувствуешь, прочитав это письмо?",
                    )}
                  </p>
                  <button
                    onClick={() => setShowReaction(true)}
                    className="py-2.5 px-6 rounded-2xl font-medium text-text-main bg-brand/10 border border-brand/20 hover:bg-brand/20 transition-colors cursor-pointer"
                  >
                    {t("Share reaction", "Поделиться реакцией")}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="bg-bg-card p-6 rounded-2xl animate-scale-in border border-white/5 shadow-xl">
            <h3 className="text-2xl font-bold tracking-tight text-center mb-4 text-text-main">
              {t("Your reaction ✨", "Твоя реакция ✨")}
            </h3>

            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {REACTION_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setSelectedReaction(emoji)}
                  className={`text-4xl p-2 rounded-2xl transition-all cursor-pointer ${
                    selectedReaction === emoji
                      ? "bg-brand/20 scale-125 ring-2 ring-brand"
                      : "hover:bg-bg-inner"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>

            <div className="mb-6">
              <label className="text-sm font-medium text-text-main/40 mb-2 block">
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
                className="w-full p-3 rounded-xl border border-none bg-bg-inner text-text-main text-base focus:outline-none focus:border-brand/50"
              />
            </div>

            <button
              onClick={handleReaction}
              disabled={isSaving || !selectedReaction}
              className="w-full py-3 rounded-2xl font-medium bg-brand hover:bg-brand-dark text-white disabled:opacity-50 transition-colors cursor-pointer"
            >
              {t("Save reaction", "Сохранить реакцию")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

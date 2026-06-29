import React, { useState } from "react";
import {
  Clock,
  Sparkles,
  Heart,
  Send,
  ArrowLeft,
  PenLine,
  Shuffle,
} from "lucide-react";
import { LETTER_TEMPLATES } from "../../types/letters";
import type {
  LetterMood,
  LetterDeliveryTime,
  LetterTemplate,
} from "../../types/letters";
import { letterService } from "../../services/letterService";
import { useTranslation } from "react-i18next";

const MOOD_ICONS: Record<LetterMood, string> = {
  hopeful: "💙",
  grateful: "🙏",
  determined: "✨",
  honest: "💭",
  forgiving: "🕊️",
};

const MOOD_LABELS: Record<LetterMood, string> = {
  hopeful: "Надежда",
  grateful: "Благодарность",
  determined: "Решимость",
  honest: "Честность",
  forgiving: "Прощение",
};

const DELIVERY_OPTIONS: {
  value: LetterDeliveryTime;
  label: string;
  description: string;
}[] = [
  { value: 7, label: "1 неделя", description: "Быстрый взгляд назад" },
  { value: 30, label: "1 месяц", description: "Заметные изменения" },
  { value: 60, label: "2 месяца", description: "Серьёзный прогресс" },
  { value: 90, label: "3 месяца", description: "Новая глава" },
];

interface WriteLetterProps {
  onComplete: () => void;
  onCancel: () => void;
}

export const WriteLetter: React.FC<WriteLetterProps> = ({
  onComplete,
  onCancel,
}) => {
  const { t } = useTranslation();
  const [step, setStep] = useState<"choose" | "write" | "preview">("choose");
  const [selectedTemplate, setSelectedTemplate] =
    useState<LetterTemplate | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<LetterMood>("hopeful");
  const [deliveryInDays, setDeliveryInDays] = useState<LetterDeliveryTime>(30);
  const [isSaving, setIsSaving] = useState(false);

  const handleChooseTemplate = (template: LetterTemplate) => {
    setSelectedTemplate(template);
    setMood(template.mood);
    setTitle(template.title);
    setStep("write");
  };

  const handleStartBlank = () => {
    setSelectedTemplate(null);
    setStep("write");
  };

  const handleRandomPrompt = () => {
    const allPrompts = LETTER_TEMPLATES.flatMap((t) => t.prompts);
    const randomPrompt =
      allPrompts[Math.floor(Math.random() * allPrompts.length)];
    setContent((prev) => prev + (prev ? "\n\n" : "") + randomPrompt + "\n");
  };

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) return;

    setIsSaving(true);
    try {
      await letterService.createLetter({
        title: title.trim(),
        content: content.trim(),
        mood,
        deliveryInDays,
      });
      onComplete();
    } catch (error) {
      console.error("Failed to save letter:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (step === "choose") {
    return (
      <div className="p-4 space-y-6 max-w-lg mx-auto pb-24">
        <button
          onClick={onCancel}
          className="flex items-center text-base text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 mt-4"
        >
          <ArrowLeft strokeWidth={1.5} className="w-4 h-4 mr-1" />
          {t("Back to letters", "Назад к письмам")}
        </button>
        <div className="text-center mt-4">
          <h2 className="text-3xl md:text-4xl font-display text-zinc-100 leading-[1.35]">
            ✉️ {t("Letter to the Future", "Письмо в будущее")}
          </h2>
          <p className="text-base text-zinc-500 dark:text-zinc-400 mt-1 font-sans">
            {t(
              "Write a letter to yourself that will arrive later",
              "Напиши себе письмо, которое придёт через время",
            )}
          </p>
        </div>

        <button
          onClick={handleStartBlank}
          className="w-full py-6 flex items-center justify-center border-dashed border-2 rounded-2xl text-zinc-600 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700 hover:border-purple-400 dark:hover:border-purple-500 transition-colors"
        >
          <PenLine strokeWidth={1.5} className="w-5 h-5 mr-2" />
          {t("Start with a blank slate", "Начать с чистого листа")}
        </button>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
            {t("Or choose a template:", "Или выбери шаблон:")}
          </h3>
          <div className="space-y-3">
            {LETTER_TEMPLATES.map((template) => (
              <div
                key={template.id}
                className="p-4 cursor-pointer hover:shadow-lg transition-all duration-200 hover:-tranzinc-y-0.5 border-l-4 border-l-purple-400 bg-white dark:bg-zinc-800 rounded-xl shadow-sm"
                onClick={() => handleChooseTemplate(template)}
              >
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{template.icon}</div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-zinc-100">
                      {t(template.title, template.title)}
                    </h4>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                      {t(template.example, template.example)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (step === "write") {
    return (
      <div className="p-4 space-y-4 max-w-lg mx-auto pb-24">
        <div className="flex items-center justify-between mt-4">
          <button
            className="flex items-center text-base text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            onClick={() => setStep("choose")}
          >
            <ArrowLeft strokeWidth={1.5} className="w-4 h-4 mr-1" />
            {t("Back", "Назад")}
          </button>
          <button
            className="flex items-center text-base text-purple-500 hover:text-purple-600"
            onClick={handleRandomPrompt}
          >
            <Shuffle className="w-4 h-4 mr-1" />
            {t("Prompt", "Подсказка")}
          </button>
        </div>

        <div>
          <label className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-2 block">
            {t("Letter mood", "Настроение письма")}
          </label>
          <div className="flex gap-2 flex-wrap">
            {(Object.entries(MOOD_LABELS) as [LetterMood, string][]).map(
              ([key, label]) => (
                <button
                  key={key}
                  onClick={() => setMood(key)}
                  className={`px-3 py-1.5 rounded-full text-base transition-all ${
                    mood === key
                      ? "bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-200 ring-2 ring-purple-400"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  {MOOD_ICONS[key]} {t(label, label)}
                </button>
              ),
            )}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1 block">
            {t("Letter Title", "Заголовок письма")}
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t(
              "e.g. 'Don't give up' or 'You made it'",
              "Например: 'Не сдавайся' или 'Ты справилась'",
            )}
            className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-xl font-medium"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1 block">
            {t("Letter content", "Текст письма")}
          </label>
          {selectedTemplate && (
            <div className="mb-2 p-3 bg-purple-50 dark:bg-purple-950/30 rounded-xl">
              <p className="text-sm font-medium text-purple-600 dark:text-purple-300 mb-2">
                {t("Guiding questions:", "Наводящие вопросы:")}
              </p>
              {selectedTemplate.prompts.map((prompt, i) => (
                <p
                  key={i}
                  className="text-sm text-purple-500 dark:text-purple-400 mb-1"
                >
                  • {t(prompt, prompt)}
                </p>
              ))}
            </div>
          )}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t("Dear me...", "Дорогой/дорогая я...")}
            className="w-full p-3 min-h-[200px] text-lg leading-relaxed resize-none rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
          />
          <p className="text-sm text-zinc-400 mt-1 text-right">
            {content.length} {t("characters", "символов")}
          </p>
        </div>

        <div>
          <label className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-2 block">
            {t("When to deliver?", "Когда доставить?")}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {DELIVERY_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => setDeliveryInDays(option.value)}
                className={`p-3 rounded-2xl text-left transition-all ${
                  deliveryInDays === option.value
                    ? "bg-purple-100 dark:bg-purple-900/50 ring-2 ring-purple-400"
                    : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Clock strokeWidth={1.5} className="w-4 h-4" />
                  <span className="font-semibold text-zinc-100">
                    {t(option.label, option.label)}
                  </span>
                </div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {t(option.description, option.description)}
                </p>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setStep("preview")}
          disabled={!title.trim() || !content.trim()}
          className="w-full py-3 mt-4 rounded-2xl font-medium flex items-center justify-center bg-purple-500 text-white disabled:opacity-50"
        >
          {t("Next: Preview", "Далее: предпросмотр")}
        </button>
      </div>
    );
  }

  if (step === "preview") {
    const deliveryOption = DELIVERY_OPTIONS.find(
      (o) => o.value === deliveryInDays,
    )!;

    return (
      <div className="p-4 space-y-4 max-w-lg mx-auto pb-24">
        <button
          className="flex items-center text-base text-zinc-500 mt-4"
          onClick={() => setStep("write")}
        >
          <ArrowLeft strokeWidth={1.5} className="w-4 h-4 mr-1" />
          {t("Edit", "Редактировать")}
        </button>

        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-display text-zinc-100 leading-[1.35]">
            {t("Letter Preview", "Предпросмотр письма")}
          </h2>
          <p className="text-base text-zinc-500 dark:text-zinc-400 font-sans">
            {t(
              "This is how it will look when received",
              "Так оно будет выглядеть при получении",
            )}
          </p>
        </div>

        <div className="relative bg-purple-500/10   dark:/50 dark:/50 rounded-2xl p-6 border border-purple-200 dark:border-purple-800 shadow-lg">
          <div className="absolute top-4 right-4 w-12 h-14 bg-white dark:bg-zinc-800 rounded-sm border border-dashed border-zinc-300 dark:border-zinc-600 flex items-center justify-center shadow-sm">
            <span className="text-xl">{MOOD_ICONS[mood]}</span>
          </div>

          <div className="space-y-3 mt-4">
            <div className="text-sm text-zinc-400 font-sans">
              {t("Letter from", "Письмо от")} {new Date().toLocaleDateString()}
            </div>
            <h3 className="text-2xl font-display tracking-tight text-zinc-100 leading-[1.35]">
              {title}
            </h3>
            <p className="text-base text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap">
              {content}
            </p>
            <div className="text-sm text-zinc-400 italic mt-6">
              {t("Will be delivered in", "Будет доставлено через")}{" "}
              {t(deliveryOption.label, deliveryOption.label).toLowerCase()} —{" "}
              {new Date(
                Date.now() + deliveryInDays * 24 * 60 * 60 * 1000,
              ).toLocaleDateString()}
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full py-4 rounded-2xl text-xl font-semibold flex items-center justify-center text-white bg-purple-500/10   hover: hover: transition-colors"
        >
          {isSaving ? (
            <>{t("Saving...", "Сохраняю...")}</>
          ) : (
            <>
              <Send strokeWidth={1.5} className="w-5 h-5 mr-2" />
              {t("Send letter to the future", "Отправить письмо в будущее")}
            </>
          )}
        </button>

        <p className="text-sm text-center text-zinc-400">
          {t(
            "The letter will be saved locally and shown on the specified day.",
            "Письмо будет сохранено локально и показано в указанный день",
          )}
        </p>
      </div>
    );
  }

  return null;
};

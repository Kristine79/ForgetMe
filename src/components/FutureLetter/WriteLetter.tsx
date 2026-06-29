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
          className="flex items-center text-base text-text-main/50 hover:text-text-main mt-4 cursor-pointer"
        >
          <ArrowLeft strokeWidth={1.5} className="w-4 h-4 mr-1" />
          {t("Back to letters", "Назад к письмам")}
        </button>
        <div className="text-center mt-4">
          <h2 className="text-3xl md:text-4xl font-display text-text-main leading-[1.35]">
            ✉️ {t("Letter to the Future", "Письмо в будущее")}
          </h2>
          <p className="text-base text-text-main/50 mt-1 font-sans">
            {t(
              "Write a letter to yourself that will arrive later",
              "Напиши себе письмо, которое придёт через время",
            )}
          </p>
        </div>

        <button
          onClick={handleStartBlank}
          className="w-full py-6 flex items-center justify-center border-dashed border-2 rounded-2xl text-text-main/40 border-white/5 hover:border-brand hover:text-text-main transition-colors cursor-pointer"
        >
          <PenLine strokeWidth={1.5} className="w-5 h-5 mr-2" />
          {t("Start with a blank slate", "Начать с чистого листа")}
        </button>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-text-main/40 mb-3">
            {t("Or choose a template:", "Или выбери шаблон:")}
          </h3>
          <div className="space-y-3">
            {LETTER_TEMPLATES.map((template) => (
              <div
                key={template.id}
                className="p-4 cursor-pointer hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 border-l-4 border-l-brand bg-bg-card border border-white/5 rounded-xl shadow-sm"
                onClick={() => handleChooseTemplate(template)}
              >
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{template.icon}</div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-text-main">
                      {t(template.title, template.title)}
                    </h4>
                    <p className="text-sm text-text-main/40 mt-0.5 line-clamp-1">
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
            className="flex items-center text-base text-text-main/50 hover:text-text-main cursor-pointer"
            onClick={() => setStep("choose")}
          >
            <ArrowLeft strokeWidth={1.5} className="w-4 h-4 mr-1" />
            {t("Back", "Назад")}
          </button>
          <button
            className="flex items-center text-base text-brand hover:text-brand-dark cursor-pointer"
            onClick={handleRandomPrompt}
          >
            <Shuffle className="w-4 h-4 mr-1" />
            {t("Prompt", "Подсказка")}
          </button>
        </div>

        <div>
          <label className="text-sm font-medium text-text-main/40 mb-2 block">
            {t("Letter mood", "Настроение письма")}
          </label>
          <div className="flex gap-2 flex-wrap">
            {(Object.entries(MOOD_LABELS) as [LetterMood, string][]).map(
              ([key, label]) => (
                <button
                  key={key}
                  onClick={() => setMood(key)}
                  className={`px-3 py-1.5 rounded-full text-base transition-all cursor-pointer ${
                    mood === key
                      ? "bg-brand/20 text-brand ring-2 ring-brand"
                      : "bg-bg-inner text-text-main/40"
                  }`}
                >
                  {MOOD_ICONS[key]} {t(label, label)}
                </button>
              ),
            )}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-text-main/40 mb-1 block">
            {t("Letter Title", "Заголовок письма")}
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t(
              "e.g. 'Don't give up' or 'You made it'",
              "Например: 'Не сдавайся' или 'Ты справилась'",
            )}
            className="w-full p-3 rounded-xl border border-none bg-bg-inner text-text-main text-xl font-medium focus:outline-none focus:border-brand/50"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-text-main/40 mb-1 block">
            {t("Letter content", "Текст письма")}
          </label>
          {selectedTemplate && (
            <div className="mb-2 p-3 bg-brand/10 border border-brand/20 rounded-xl">
              <p className="text-sm font-medium text-brand mb-2">
                {t("Guiding questions:", "Наводящие вопросы:")}
              </p>
              {selectedTemplate.prompts.map((prompt, i) => (
                <p
                  key={i}
                  className="text-sm text-brand/80 mb-1"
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
            className="w-full p-3 min-h-[200px] text-lg leading-relaxed resize-none rounded-xl border border-none bg-bg-inner text-text-main focus:outline-none focus:border-brand/50"
          />
          <p className="text-sm text-text-main/30 mt-1 text-right">
            {content.length} {t("characters", "символов")}
          </p>
        </div>

        <div>
          <label className="text-sm font-medium text-text-main/40 mb-2 block">
            {t("When to deliver?", "Когда доставить?")}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {DELIVERY_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => setDeliveryInDays(option.value)}
                className={`p-3 rounded-2xl text-left transition-all cursor-pointer ${
                  deliveryInDays === option.value
                    ? "bg-brand/20 ring-2 ring-brand"
                    : "bg-bg-inner hover:bg-bg-inner/80"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Clock strokeWidth={1.5} className="w-4 h-4 text-brand" />
                  <span className="font-semibold text-text-main">
                    {t(option.label, option.label)}
                  </span>
                </div>
                <p className="text-sm text-text-main/30 mt-0.5">
                  {t(option.description, option.description)}
                </p>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setStep("preview")}
          disabled={!title.trim() || !content.trim()}
          className="w-full py-3 mt-4 rounded-2xl font-medium flex items-center justify-center bg-brand hover:bg-brand-dark text-white disabled:opacity-50 cursor-pointer"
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
          className="flex items-center text-base text-text-main/50 mt-4 cursor-pointer hover:text-text-main"
          onClick={() => setStep("write")}
        >
          <ArrowLeft strokeWidth={1.5} className="w-4 h-4 mr-1" />
          {t("Edit", "Редактировать")}
        </button>

        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-display text-text-main leading-[1.35]">
            {t("Letter Preview", "Предпросмотр письма")}
          </h2>
          <p className="text-base text-text-main/50 font-sans">
            {t(
              "This is how it will look when received",
              "Так оно будет выглядеть при получении",
            )}
          </p>
        </div>

        <div className="relative bg-bg-card rounded-2xl p-6 border border-white/5 shadow-lg">
          <div className="absolute top-4 right-4 w-12 h-14 bg-bg-inner rounded-sm border border-dashed border-white/10 flex items-center justify-center shadow-sm">
            <span className="text-xl">{MOOD_ICONS[mood]}</span>
          </div>

          <div className="space-y-3 mt-4">
            <div className="text-sm text-text-main/30 font-sans">
              {t("Letter from", "Письмо от")} {new Date().toLocaleDateString()}
            </div>
            <h3 className="text-2xl font-display tracking-tight text-text-main leading-[1.35]">
              {title}
            </h3>
            <p className="text-base text-text-main/70 whitespace-pre-wrap">
              {content}
            </p>
            <div className="text-sm text-text-main/30 italic mt-6">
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
          className="w-full py-4 rounded-2xl text-xl font-semibold flex items-center justify-center text-white bg-brand hover:bg-brand-dark transition-colors cursor-pointer"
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

        <p className="text-sm text-center text-text-main/30">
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

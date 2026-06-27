import React, { useState } from "react";
import { X, Save, Eye, ArrowLeftRight } from "lucide-react";
import { CATEGORIES } from "../../data/cardDecks";
import type {
  CustomCard,
  CardCategory,
  CardContentType,
} from "../../types/cardDeck";

const Button = ({ children, variant, size, className, ...props }: any) => {
  const base =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
  const variants: any = {
    ghost:
      "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200",
    outline:
      "border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800",
    default:
      "bg-zinc-900 text-white hover:bg-zinc-900/90 dark:bg-zinc-50 dark:text-zinc-900",
  };
  const sizes: any = {
    sm: "h-9 px-3 text-sm",
    default: "h-10 px-4 py-2",
  };
  return (
    <button
      className={`${base} ${variants[variant || "default"]} ${sizes[size || "default"]} ${className || ""}`}
      {...props}
    >
      {children}
    </button>
  );
};

const Badge = ({ children, variant, className, ...props }: any) => {
  return (
    <div
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ""}`}
      {...props}
    >
      {children}
    </div>
  );
};

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={`flex min-h-[80px] w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-base placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-[#0f0f0f] dark:focus:ring-zinc-300 ${className || ""}`}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={`flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-base placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-[#0f0f0f] dark:focus:ring-zinc-300 ${className || ""}`}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

const UICard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={`rounded-2xl border border-zinc-200 bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border-none text-zinc-200 ${className || ""}`}
    {...props}
  />
));
UICard.displayName = "Card";

interface CreateCardProps {
  onSave: (card: CustomCard) => void;
  onClose: () => void;
}

const EMOJI_OPTIONS = [
  "💡",
  "🌟",
  "💪",
  "❤️",
  "🕊️",
  "🌈",
  "🔥",
  "💎",
  "🎯",
  "🦋",
  "🌻",
  "✨",
  "😰",
  "🫀",
  "🥱",
  "😤",
  "😢",
  "😔",
  "💔",
  "😨",
  "😞",
];
const BACK_EMOJI_OPTIONS = [
  "🔄",
  "🧘",
  "✍️",
  "🔁",
  "💡",
  "👁️",
  "🫁",
  "📄",
  "🚀",
  "💧",
  "🕯️",
  "📋",
  "💪",
  "🏆",
  "🎁",
  "🤝",
  "💎",
  "📖",
  "🎞️",
  "🌟",
];

export const CreateCard: React.FC<CreateCardProps> = ({ onSave, onClose }) => {
  const [frontTitle, setFrontTitle] = useState("");
  const [frontContent, setFrontContent] = useState("");
  const [frontEmoji, setFrontEmoji] = useState("😰");
  const [backTitle, setBackTitle] = useState("");
  const [backContent, setBackContent] = useState("");
  const [backEmoji, setBackEmoji] = useState("💡");
  const [category, setCategory] = useState<CardCategory>("custom");
  const [contentType, setContentType] = useState<CardContentType>("reframe");
  const [showPreview, setShowPreview] = useState(false);
  const [previewFlipped, setPreviewFlipped] = useState(false);

  const handleSave = () => {
    if (
      !frontTitle.trim() ||
      !frontContent.trim() ||
      !backTitle.trim() ||
      !backContent.trim()
    )
      return;

    const card: CustomCard = {
      id: `custom_${Date.now()}`,
      category,
      contentType,
      createdAt: Date.now(),
      reviewCount: 0,
      isFavorite: false,
      effectiveness: 0,
      front: {
        emoji: frontEmoji,
        title: frontTitle.trim(),
        content: frontContent.trim(),
      },
      back: {
        emoji: backEmoji,
        title: backTitle.trim(),
        content: backContent.trim(),
      },
    };

    onSave(card);
  };

  const isValid =
    frontTitle.trim() &&
    frontContent.trim() &&
    backTitle.trim() &&
    backContent.trim();

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <UICard className="w-full max-w-md max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold tracking-tight">Создать карту</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X strokeWidth={1.5} className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-zinc-500 bg-purple-50 dark:bg-purple-950/30 p-2 rounded-xl">
            💡 Карта имеет две стороны: <strong>проблема/мысль</strong> →{" "}
            <strong>решение/ответ</strong>
          </p>

          {/* Тип и категория */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-sm font-medium text-zinc-500 mb-1 block">
                Тип карты
              </label>
              <select
                className="w-full text-base rounded-xl border border-zinc-200 p-2 bg-white dark:bg-[#0f0f0f] dark:border-zinc-800"
                value={contentType}
                onChange={(e) =>
                  setContentType(e.target.value as CardContentType)
                }
              >
                <option value="reframe">Мысль → Переосмысление</option>
                <option value="exercise">Ситуация → Упражнение</option>
                <option value="question">Вопрос → Мой ответ</option>
                <option value="mantra">Мантра → Повторение</option>
                <option value="quote">Цитата → Интерпретация</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-zinc-500 mb-1 block">
                Категория
              </label>
              <select
                className="w-full text-base rounded-xl border border-zinc-200 p-2 bg-white dark:bg-[#0f0f0f] dark:border-zinc-800"
                value={category}
                onChange={(e) => setCategory(e.target.value as CardCategory)}
              >
                {CATEGORIES.filter((c) => c.id !== "custom").map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.nameRu}
                  </option>
                ))}
                <option value="custom">✨ Мои карты</option>
              </select>
            </div>
          </div>

          {/* === ЛИЦЕВАЯ СТОРОНА === */}
          <div className="border-l-4 border-red-400 pl-3">
            <h4 className="font-medium text-base text-red-600 mb-2">
              Лицевая сторона (проблема)
            </h4>

            <div className="mb-2">
              <label className="text-sm text-zinc-500 mb-1 block">Эмодзи</label>
              <div className="flex flex-wrap gap-1">
                {EMOJI_OPTIONS.map((e) => (
                  <button
                    key={e}
                    onClick={() => setFrontEmoji(e)}
                    className={`text-2xl p-1.5 rounded-xl transition-all ${
                      frontEmoji === e
                        ? "bg-red-100 dark:bg-red-900/50 ring-2 ring-red-400 scale-110"
                        : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            <Input
              className="mb-2"
              value={frontTitle}
              onChange={(e) => setFrontTitle(e.target.value)}
              placeholder="Заголовок (например: 'Рука тянется проверить')"
            />
            <Textarea
              value={frontContent}
              onChange={(e) => setFrontContent(e.target.value)}
              placeholder="Опиши ситуацию, мысль или чувство..."
              rows={3}
            />
          </div>

          {/* Разделитель */}
          <div className="flex items-center gap-2">
            <div className="flex-1 border-t border-zinc-200 dark:border-zinc-800" />
            <ArrowLeftRight className="w-4 h-4 text-zinc-400" />
            <span className="text-sm text-zinc-400">переворот</span>
            <div className="flex-1 border-t border-zinc-200 dark:border-zinc-800" />
          </div>

          {/* === ОБОРОТНАЯ СТОРОНА === */}
          <div className="border-l-4 border-purple-400 pl-3">
            <h4 className="font-medium text-base text-purple-600 mb-2">
              Оборотная сторона (решение)
            </h4>

            <div className="mb-2">
              <label className="text-sm text-zinc-500 mb-1 block">Эмодзи</label>
              <div className="flex flex-wrap gap-1">
                {BACK_EMOJI_OPTIONS.map((e) => (
                  <button
                    key={e}
                    onClick={() => setBackEmoji(e)}
                    className={`text-2xl p-1.5 rounded-xl transition-all ${
                      backEmoji === e
                        ? "bg-purple-100 dark:bg-purple-900/50 ring-2 ring-purple-400 scale-110"
                        : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            <Input
              className="mb-2"
              value={backTitle}
              onChange={(e) => setBackTitle(e.target.value)}
              placeholder="Заголовок решения (например: 'Техника 5-4-3-2-1')"
            />
            <Textarea
              value={backContent}
              onChange={(e) => setBackContent(e.target.value)}
              placeholder="Опиши решение, упражнение или ответ..."
              rows={3}
            />
          </div>

          {/* Кнопки */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowPreview(!showPreview)}
            >
              <Eye strokeWidth={1.5} className="w-4 h-4 mr-1" />
              Предпросмотр
            </Button>
            <Button className="flex-1" onClick={handleSave} disabled={!isValid}>
              <Save strokeWidth={1.5} className="w-4 h-4 mr-1" />
              Сохранить
            </Button>
          </div>

          {/* Предпросмотр */}
          {showPreview && isValid && (
            <div
              className="perspective-1000 w-full"
              style={{ height: "300px" }}
            >
              <div
                className={`relative w-full h-full transition-transform duration-500 transform-style-3d cursor-pointer ${
                  previewFlipped ? "rotate-y-180" : ""
                }`}
                onClick={() => setPreviewFlipped(!previewFlipped)}
              >
                {/* Лицевая */}
                <div className="absolute inset-0 backface-hidden rounded-2xl overflow-hidden bg-purple-500/10   p-4 text-white flex flex-col items-center justify-center">
                  <div className="text-4xl mb-2 animate-float">
                    {frontEmoji}
                  </div>
                  <h4 className="font-bold text-center text-2xl">
                    {frontTitle}
                  </h4>
                  <p className="text-lg text-center opacity-90 mt-2 whitespace-pre-line">
                    {frontContent}
                  </p>
                  <p className="text-sm opacity-60 mt-3 animate-pulse">
                    👆 Нажми для переворота
                  </p>
                </div>

                {/* Оборотная */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl overflow-hidden bg-purple-500/10   p-4 text-white flex flex-col items-center justify-center">
                  <div className="text-4xl mb-2">{backEmoji}</div>
                  <h4 className="font-bold text-center text-purple-300 text-2xl">
                    {backTitle}
                  </h4>
                  <p className="text-lg text-center opacity-90 mt-2 whitespace-pre-line">
                    {backContent}
                  </p>
                  <p className="text-sm opacity-60 mt-3">
                    👆 Нажми для возврата
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </UICard>
    </div>
  );
};

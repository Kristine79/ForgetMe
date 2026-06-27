import React, { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  RotateCw,
  PenLine,
  Volume2,
  Sparkles,
  HelpCircle,
  Quote,
  RefreshCcw,
  Brain,
  Smartphone,
  Sunrise,
  Moon,
  Zap,
  CloudRain,
  Gem,
  Camera,
  HeartHandshake,
  Shield,
  Search,
} from "lucide-react";
import { motion } from "motion/react";
import { CATEGORIES } from "../../data/cardDecks";
import { cardDeckService } from "../../services/cardDeckService";
import type { Card, BuiltInCard, CustomCard } from "../../types/cardDeck";

const CategoryIcon = ({ iconName, className = "w-4 h-4" }: { iconName: string; className?: string }) => {
  const icons: Record<string, any> = {
    Flame: Sparkles,
    Sunrise,
    Moon,
    Zap,
    CloudRain,
    Heart,
    Gem,
    Shield,
    Camera,
    HeartHandshake,
    Sparkles,
    Search,
    Smartphone,
  };
  const Icon = icons[iconName] || Sparkles;
  return (
    <motion.div
      animate={{ scale: [1, 1.1, 1] }}
      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
    >
      <Icon className={className} strokeWidth={1.5} />
    </motion.div>
  );
};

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
      className={`flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className || ""}`}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

interface CardViewerProps {
  card: Card;
  onNext?: () => void;
  onPrev?: () => void;
  hasNext?: boolean;
  hasPrev?: boolean;
  isFavorite?: boolean;
  onFavoriteToggle?: () => void;
}

// Заголовки оборотной стороны в зависимости от типа контента
const BACK_TITLES: Record<
  string,
  { title: string; icon: any; actionLabel: string }
> = {
  reframe: {
    title: "Переосмысление",
    icon: RefreshCcw,
    actionLabel: "Я запомню это",
  },
  exercise: { title: "Упражнение", icon: Brain, actionLabel: "Выполнить" },
  question: {
    title: "Твой ответ",
    icon: HelpCircle,
    actionLabel: "Сохранить ответ",
  },
  mantra: { title: "Повторение", icon: RotateCw, actionLabel: "Повторить 3 раза" },
  quote: {
    title: "Как это про тебя?",
    icon: Quote,
    actionLabel: "Записать мысль",
  },
};

export const CardViewer: React.FC<CardViewerProps> = ({
  card,
  onNext,
  onPrev,
  hasNext = false,
  hasPrev = false,
  isFavorite = false,
  onFavoriteToggle,
}) => {
  const { t } = useTranslation();
  const [isFlipped, setIsFlipped] = useState(false);
  const [userResponse, setUserResponse] = useState("");
  const [showCopied, setShowCopied] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const category = CATEGORIES.find((c) => c.id === card.category);
  const backInfo = BACK_TITLES[card.contentType] || BACK_TITLES.quote;
  const isBuiltIn = "author" in card;

  // Определяем, нужно ли поле ввода на обороте
  const showResponseInput =
    card.contentType === "question" || card.contentType === "quote";

  const handleFlip = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setIsFlipped(!isFlipped);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = isFlipped
      ? `${card.back.emoji} ${card.back.title}\n\n${card.back.content}`
      : `${card.front.emoji} ${card.front.title}\n\n${card.front.content}`;
    navigator.clipboard.writeText(text).then(() => {
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    });
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const face = isFlipped ? card.back : card.front;
    if (navigator.share) {
      try {
        await navigator.share({
          title: face.title,
          text: `${face.emoji} ${face.title}\n\n${face.content}\n\n— из приложения ForgetMe`,
        });
      } catch (err) {}
    }
  };

  const handleSaveResponse = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Здесь можно сохранить ответ пользователя
    console.log("User response saved:", userResponse);
    setUserResponse("");
    handleFlip(); // Перевернуть обратно
  };

  return (
    <div className="perspective-1000 w-full max-w-sm mx-auto">
      {/* Карта */}
      <div
        ref={cardRef}
        className={`relative w-full aspect-[3/4] transition-transform duration-500 transform-style-3d cursor-pointer ${
          isFlipped ? "rotate-y-180" : ""
        }`}
        onClick={handleFlip}
      >
        {/* ========== ЛИЦЕВАЯ СТОРОНА ========== */}
        <div className="absolute inset-0 backface-hidden rounded-2xl overflow-hidden bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none">
          {/* Subtle gradient accent */}
          <div
            className={`absolute inset-0 bg-purple-500/5 ${category?.gradient || " "} opacity-20`}
          />

          {/* Содержимое */}
          <div className="relative h-full flex flex-col p-6 text-white">
            {/* Верхняя панель */}
            <div className="flex items-center justify-between mb-3">
              <Badge className="bg-purple-500/10 text-purple-400 border border-purple-500/20 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase flex items-center gap-1.5">
                <CategoryIcon iconName={category?.icon || ""} />
                {category?.nameRu}
              </Badge>
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                {card.contentType === "reframe" && "Мысль"}
                {card.contentType === "exercise" && "Ситуация"}
                {card.contentType === "question" && "Вопрос"}
                {card.contentType === "mantra" && "Мантра"}
                {card.contentType === "quote" && "Цитата"}
              </span>
            </div>

            {/* Эмодзи (Icon in circle style) */}
            <div className="flex justify-center my-6">
              <div className="w-20 h-20 bg-purple-500/10 text-purple-400 rounded-3xl flex items-center justify-center border border-purple-500/20 shadow-lg shadow-purple-500/5">
                 <CategoryIcon iconName={category?.icon || ""} className="w-10 h-10" />
              </div>
            </div>

            {/* Заголовок */}
            <h3 className="text-2xl font-bold text-center mb-3 px-2 text-zinc-100">
              {card.front.title}
            </h3>

            {/* Контент */}
            <div className="flex-1 flex items-center justify-center overflow-y-auto">
              <p className="text-lg leading-relaxed text-center text-zinc-400 italic whitespace-pre-line px-2">
                "{card.front.content}"
              </p>
            </div>

            {/* Автор (для цитат) */}
            {isBuiltIn && (card as BuiltInCard).author && (
              <p className="text-sm text-center text-zinc-500 mt-2">
                — {(card as BuiltInCard).author}
              </p>
            )}

            {/* Подсказка переворота */}
            <div className="text-center mt-3">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-purple-400 uppercase tracking-wider animate-pulse">
                <RotateCw strokeWidth={1.5} className="w-3.5 h-3.5" />
                <span>{t("Tap to flip", "Нажми, чтобы перевернуть")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========== ОБОРОТНАЯ СТОРОНА ========== */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl overflow-hidden bg-[#0f0f0f] border border-purple-900/40 shadow-[0_0_20px_rgba(99,102,241,0.05)]">
          {/* Содержимое */}
          <div className="relative h-full flex flex-col p-6 text-white">
            {/* Верхняя панель */}
            <div className="flex items-center justify-between mb-3">
              <Badge className="bg-purple-500/20 text-purple-400 border-none text-[10px] font-bold tracking-wider uppercase flex items-center gap-1.5 px-3 py-1">
                <backInfo.icon className="w-3.5 h-3.5" />
                {backInfo.title}
              </Badge>
              <span className="text-[10px] font-bold text-purple-500/50 uppercase tracking-widest">
                Решение
              </span>
            </div>

            {/* Эмодзи (Icon) */}
            <div className="flex justify-center my-4">
              <div className="w-16 h-16 bg-purple-500/5 text-purple-300 rounded-2xl flex items-center justify-center">
                 <backInfo.icon className="w-8 h-8" strokeWidth={1.5} />
              </div>
            </div>

            {/* Заголовок */}
            <h3 className="text-2xl font-bold tracking-tight text-center mb-3 text-purple-300">
              {card.back.title}
            </h3>

            {/* Контент */}
            <div className="flex-1 overflow-y-auto">
              <p className="text-base leading-relaxed text-center text-zinc-300 whitespace-pre-line px-2">
                {card.back.content}
              </p>

              {/* Поле ввода for question and quote */}
              {showResponseInput && (
                <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                  <Textarea
                    className="w-full bg-[#1a1a1a] border border-zinc-800 rounded-xl p-3 text-zinc-200 placeholder-zinc-600 text-base resize-none focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="Напиши свой ответ здесь..."
                    rows={3}
                    value={userResponse}
                    onChange={(e) => setUserResponse(e.target.value)}
                  />
                  {userResponse.trim() && (
                    <Button
                      size="sm"
                      className="w-full mt-2 bg-purple-500 hover:bg-purple-600 text-white rounded-xl font-bold uppercase tracking-wider text-[10px]"
                      onClick={handleSaveResponse}
                    >
                      <PenLine strokeWidth={1.5} className="w-3 h-3 mr-1" />
                      {backInfo.actionLabel}
                    </Button>
                  )}
                </div>
              )}

              {/* Кнопка действия for exercise and mantra */}
              {!showResponseInput && (
                <div
                  className="flex justify-center mt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 rounded-xl font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5"
                  >
                    <backInfo.icon className="w-3 h-3" />
                    {backInfo.actionLabel}
                  </Button>
                </div>
              )}
            </div>

            {/* Подсказка */}
            <div className="text-center mt-2">
              <div className="inline-flex items-center gap-1 text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                <RotateCw strokeWidth={1.5} className="w-3 h-3" />
                <span>Нажми, чтобы вернуться</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Кнопки управления */}
      <div className="flex items-center justify-between mt-3 px-2 text-zinc-400">
        <Button variant="ghost" size="sm" onClick={onPrev} disabled={!hasPrev}>
          <ChevronLeft className="w-5 h-5" />
        </Button>

        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e: any) => {
              e.stopPropagation();
              onFavoriteToggle && onFavoriteToggle();
            }}
            className={isFavorite ? "text-red-500 hover:text-red-600" : ""}
          >
            <Heart strokeWidth={1.5} className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`} />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleCopy}>
            {showCopied ? (
              <Check strokeWidth={1.5} className="w-5 h-5 text-purple-500" />
            ) : (
              <Copy className="w-5 h-5" />
            )}
          </Button>
          <Button variant="ghost" size="sm" onClick={handleShare}>
            <Share2 className="w-5 h-5" />
          </Button>
        </div>

        <Button variant="ghost" size="sm" onClick={onNext} disabled={!hasNext}>
          <ChevronRight strokeWidth={1.5} className="w-5 h-5" />
        </Button>
      </div>

      {/* Счётчик (если есть навигация) */}
      {hasNext || hasPrev ? (
        <div className="text-center mt-2">
          <span className="text-sm text-zinc-400">
            Листай карты или нажми на карту, чтобы перевернуть
          </span>
        </div>
      ) : null}
    </div>
  );
};

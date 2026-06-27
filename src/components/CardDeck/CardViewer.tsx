import React, { useState, useRef } from 'react';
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
} from 'lucide-react';
import { CATEGORIES } from '../../data/cardDecks';
import { cardDeckService } from '../../services/cardDeckService';
import type { Card, BuiltInCard, CustomCard } from '../../types/cardDeck';

const Button = ({ children, variant, size, className, ...props }: any) => {
  const base = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
  const variants: any = {
    ghost: "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200",
    outline: "border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800",
    default: "bg-slate-900 text-white hover:bg-slate-900/90 dark:bg-slate-50 dark:text-slate-900",
  };
  const sizes: any = {
    sm: "h-9 px-3 text-xs",
    default: "h-10 px-4 py-2",
  };
  return (
    <button className={`${base} ${variants[variant || 'default']} ${sizes[size || 'default']} ${className || ''}`} {...props}>
      {children}
    </button>
  );
};

const Badge = ({ children, variant, className, ...props }: any) => {
  return (
    <div className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ''}`} {...props}>
      {children}
    </div>
  );
};

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={`flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className || ''}`}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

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
const BACK_TITLES: Record<string, { title: string; emoji: string; actionLabel: string }> = {
  reframe: { title: 'Переосмысление', emoji: '🔄', actionLabel: 'Я запомню это' },
  exercise: { title: 'Упражнение', emoji: '🧘', actionLabel: 'Выполнить' },
  question: { title: 'Твой ответ', emoji: '✍️', actionLabel: 'Сохранить ответ' },
  mantra: { title: 'Повторение', emoji: '🔁', actionLabel: 'Повторить 3 раза' },
  quote: { title: 'Как это про тебя?', emoji: '💡', actionLabel: 'Записать мысль' },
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
  const [isFlipped, setIsFlipped] = useState(false);
  const [userResponse, setUserResponse] = useState('');
  const [showCopied, setShowCopied] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const category = CATEGORIES.find(c => c.id === card.category);
  const backInfo = BACK_TITLES[card.contentType] || BACK_TITLES.quote;
  const isBuiltIn = 'author' in card;

  // Определяем, нужно ли поле ввода на обороте
  const showResponseInput = card.contentType === 'question' || card.contentType === 'quote';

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
          text: `${face.emoji} ${face.title}\n\n${face.content}\n\n— из приложения No Contact Shield`,
        });
      } catch (err) {}
    }
  };

  const handleSaveResponse = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Здесь можно сохранить ответ пользователя
    console.log('User response saved:', userResponse);
    setUserResponse('');
    handleFlip(); // Перевернуть обратно
  };

  return (
    <div className="perspective-1000 w-full max-w-sm mx-auto">
      {/* Карта */}
      <div
        ref={cardRef}
        className={`relative w-full aspect-[3/4] transition-transform duration-500 transform-style-3d cursor-pointer ${
          isFlipped ? 'rotate-y-180' : ''
        }`}
        onClick={handleFlip}
      >
        {/* ========== ЛИЦЕВАЯ СТОРОНА ========== */}
        <div className="absolute inset-0 backface-hidden rounded-2xl overflow-hidden shadow-xl">
          {/* Градиент */}
          <div className={`absolute inset-0 bg-gradient-to-br ${category?.gradient || 'from-purple-400 to-pink-500'} opacity-90`} />
          
          {/* Содержимое */}
          <div className="relative h-full flex flex-col p-5 text-white">
            {/* Верхняя панель */}
            <div className="flex items-center justify-between mb-3">
              <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm text-xs">
                {category?.emoji} {category?.nameRu}
              </Badge>
              <Badge className="bg-white/10 text-white/70 border-0 text-xs">
                {card.contentType === 'reframe' && 'Мысль'}
                {card.contentType === 'exercise' && 'Ситуация'}
                {card.contentType === 'question' && 'Вопрос'}
                {card.contentType === 'mantra' && 'Мантра'}
                {card.contentType === 'quote' && 'Цитата'}
              </Badge>
            </div>

            {/* Эмодзи */}
            <div className="text-6xl text-center my-4 drop-shadow-lg animate-float">
              {card.front.emoji}
            </div>

            {/* Заголовок */}
            <h3 className="text-xl font-bold text-center mb-3 px-2">
              {card.front.title}
            </h3>

            {/* Контент */}
            <div className="flex-1 flex items-center justify-center overflow-y-auto">
              <p className="text-base leading-relaxed text-center opacity-95 whitespace-pre-line px-2">
                {card.front.content}
              </p>
            </div>

            {/* Автор (для цитат) */}
            {isBuiltIn && (card as BuiltInCard).author && (
              <p className="text-xs text-center opacity-70 mt-2">
                — {(card as BuiltInCard).author}
              </p>
            )}

            {/* Подсказка переворота */}
            <div className="text-center mt-3">
              <div className="inline-flex items-center gap-1 text-sm opacity-80 animate-pulse">
                <RotateCw className="w-4 h-4" />
                <span>Нажми, чтобы увидеть {backInfo.title.toLowerCase()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========== ОБОРОТНАЯ СТОРОНА ========== */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl overflow-hidden shadow-xl">
          {/* Тёмный фон */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900" />
          
          {/* Содержимое */}
          <div className="relative h-full flex flex-col p-5 text-white">
            {/* Верхняя панель */}
            <div className="flex items-center justify-between mb-3">
              <Badge className="bg-emerald-500/30 text-emerald-200 border-0 backdrop-blur-sm text-xs">
                {backInfo.emoji} {backInfo.title}
              </Badge>
              <Badge className="bg-white/10 text-white/70 border-0 text-xs">
                Решение
              </Badge>
            </div>

            {/* Эмодзи */}
            <div className="text-5xl text-center my-3 drop-shadow-lg">
              {card.back.emoji}
            </div>

            {/* Заголовок */}
            <h3 className="text-lg font-bold text-center mb-3 text-emerald-300">
              {card.back.title}
            </h3>

            {/* Контент */}
            <div className="flex-1 overflow-y-auto">
              <p className="text-base leading-relaxed text-center opacity-90 whitespace-pre-line px-2">
                {card.back.content}
              </p>

              {/* Поле ввода для question и quote */}
              {showResponseInput && (
                <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                  <Textarea
                    className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white placeholder-white/40 text-sm resize-none focus:outline-none focus:border-emerald-400"
                    placeholder="Напиши свой ответ здесь..."
                    rows={3}
                    value={userResponse}
                    onChange={(e) => setUserResponse(e.target.value)}
                  />
                  {userResponse.trim() && (
                    <Button
                      size="sm"
                      className="w-full mt-2 bg-emerald-500 hover:bg-emerald-600 text-white"
                      onClick={handleSaveResponse}
                    >
                      <PenLine className="w-3 h-3 mr-1" />
                      {backInfo.actionLabel}
                    </Button>
                  )}
                </div>
              )}

              {/* Кнопка действия для exercise и mantra */}
              {!showResponseInput && (
                <div className="flex justify-center mt-3" onClick={(e) => e.stopPropagation()}>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    {backInfo.emoji} {backInfo.actionLabel}
                  </Button>
                </div>
              )}
            </div>

            {/* Подсказка */}
            <div className="text-center mt-2">
              <div className="inline-flex items-center gap-1 text-sm opacity-60">
                <RotateCw className="w-4 h-4" />
                <span>Нажми, чтобы вернуться</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Кнопки управления */}
      <div className="flex items-center justify-between mt-3 px-2 text-slate-400">
        <Button
          variant="ghost"
          size="sm"
          onClick={onPrev}
          disabled={!hasPrev}
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>

        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e: any) => { e.stopPropagation(); onFavoriteToggle && onFavoriteToggle(); }}
            className={isFavorite ? 'text-red-500 hover:text-red-600' : ''}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
          >
            {showCopied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
          >
            <Share2 className="w-5 h-5" />
          </Button>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onNext}
          disabled={!hasNext}
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      {/* Счётчик (если есть навигация) */}
      {hasNext || hasPrev ? (
        <div className="text-center mt-2">
          <span className="text-xs text-gray-400">
            Листай карты или нажми на карту, чтобы перевернуть
          </span>
        </div>
      ) : null}
    </div>
  );
};

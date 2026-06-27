/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import React from "react";
import {
  Clock,
  Send,
  Edit3,
  Sparkles,
  Calendar,
  ArrowLeft,
} from "lucide-react";
import type {
  FutureLetter,
  LetterMood,
  LetterDeliveryTime,
} from "../../types/letters";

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

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={`rounded-2xl border border-zinc-200 bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border-none text-zinc-200 ${className || ""}`}
    {...props}
  />
));
Card.displayName = "Card";

interface LetterPreviewProps {
  letter: Omit<FutureLetter, "id" | "writtenAt" | "isRead" | "reminderCount">;
  onSend: () => void;
  onEdit: () => void;
  onBack: () => void;
  isSending?: boolean;
}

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

const DELIVERY_LABELS: Record<LetterDeliveryTime, string> = {
  7: "1 неделя",
  30: "1 месяц",
  60: "2 месяца",
  90: "3 месяца",
};

export const LetterPreview: React.FC<LetterPreviewProps> = ({
  letter,
  onSend,
  onEdit,
  onBack,
  isSending = false,
}) => {
  const deliveryDate = new Date(
    Date.now() + letter.deliveryInDays * 24 * 60 * 60 * 1000,
  );

  return (
    <div className="p-4 space-y-4 max-w-lg mx-auto">
      {/* Навигация */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft strokeWidth={1.5} className="w-4 h-4 mr-1" />
          Назад
        </Button>
        <Button variant="ghost" size="sm" onClick={onEdit}>
          <Edit3 className="w-4 h-4 mr-1" />
          Редактировать
        </Button>
      </div>

      {/* Заголовок */}
      <div className="text-center">
        <div className="text-4xl mb-3">✉️</div>
        <h2 className="text-2xl font-bold text-zinc-200">Предпросмотр письма</h2>
        <p className="text-base text-zinc-500 dark:text-zinc-400 mt-1">
          Так оно будет выглядеть, когда придёт
        </p>
      </div>

      {/* Конверт */}
      <Card className="relative overflow-hidden border-2 border-purple-200 dark:border-purple-700 shadow-xl">
        {/* Фон конверта */}
        <div className="absolute inset-0 bg-[#1a1a1a]  dark:/50 dark:/30 dark:/20" />

        {/* Декоративная линия */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-purple-500/10   " />

        {/* Марка */}
        <div className="absolute top-4 right-4">
          <div className="w-14 h-16 bg-white dark:bg-gray-800 rounded-sm border-2 border-dashed border-purple-300 dark:border-purple-600 flex flex-col items-center justify-center shadow-sm">
            <span className="text-3xl">{MOOD_ICONS[letter.mood]}</span>
            <span className="text-[8px] text-zinc-400 mt-0.5">NCS</span>
          </div>
        </div>

        {/* Штамп */}
        <div className="absolute top-4 left-4 opacity-20 rotate-12">
          <div className="border-2 border-red-400 rounded-full px-3 py-1">
            <span className="text-sm text-red-400 font-mono">
              {new Date().toLocaleDateString("ru-RU")}
            </span>
          </div>
        </div>

        {/* Содержимое письма */}
        <div className="relative p-6 pt-8">
          {/* Мета-информация */}
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge className="bg-purple-100 dark:bg-purple-900/50 text-purple-400 dark:text-purple-300">
              {MOOD_ICONS[letter.mood]} {MOOD_LABELS[letter.mood]}
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Clock strokeWidth={1.5} className="w-3 h-3" />
              {DELIVERY_LABELS[letter.deliveryInDays]}
            </Badge>
          </div>

          {/* Заголовок письма */}
          <h3 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100 mb-3">
            {letter.title}
          </h3>

          {/* Линия-разделитель */}
          <div className="w-16 h-0.5 bg-purple-500/10   mb-4" />

          {/* Текст письма */}
          <div className="prose dark:prose-invert max-w-none">
            <p className="text-zinc-700 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed text-base">
              {letter.content}
            </p>
          </div>

          {/* Информация о доставке */}
          <div className="mt-6 pt-4 border-t border-dashed border-gray-200 dark:border-gray-700">
            <div className="flex items-start gap-3 text-base text-zinc-500 dark:text-zinc-400">
              <Calendar strokeWidth={1.5} className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <div>
                <p>
                  Будет доставлено:{" "}
                  <strong>
                    {deliveryDate.toLocaleDateString("ru-RU", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </strong>
                </p>
                <p className="text-sm mt-0.5">
                  Через {letter.deliveryInDays}{" "}
                  {letter.deliveryInDays === 1
                    ? "день"
                    : letter.deliveryInDays < 5
                      ? "дня"
                      : "дней"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Информация о хранении */}
      <div className="bg-purple-50 dark:bg-purple-950/30 rounded-xl p-3 border border-purple-200 dark:border-purple-800">
        <div className="flex items-start gap-2">
          <Sparkles strokeWidth={1.5} className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-purple-700 dark:text-purple-300">
            <p className="font-medium mb-0.5">Как это работает:</p>
            <ul className="space-y-0.5 list-disc list-inside">
              <li>Письмо сохранится локально на твоём устройстве</li>
              <li>В указанный день ты получишь уведомление</li>
              <li>Никто, кроме тебя, не увидит это письмо</li>
              <li>Ты сможешь удалить письмо в любой момент</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Кнопки */}
      <div className="flex gap-3">
        <Button variant="outline" className="flex-1" onClick={onEdit}>
          <Edit3 className="w-4 h-4 mr-2" />
          Редактировать
        </Button>
        <Button
          className="flex-1 bg-purple-500/10   hover: hover: text-white"
          onClick={onSend}
          disabled={isSending}
        >
          {isSending ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
              Отправляю...
            </>
          ) : (
            <>
              <Send strokeWidth={1.5} className="w-4 h-4 mr-2" />
              Отправить в будущее
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

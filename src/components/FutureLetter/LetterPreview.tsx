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
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer";
  const variants: any = {
    ghost:
      "hover:bg-bg-inner text-text-main/70 hover:text-text-main",
    outline:
      "border border-white/5 hover:bg-bg-inner",
    default:
      "bg-brand text-white hover:bg-brand-dark",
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
      className={`inline-flex items-center rounded-full border border-white/5 px-2.5 py-0.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ""}`}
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
    className={`bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border border-white/5 text-text-main ${className || ""}`}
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
        <div className="text-4xl mb-3 filter drop-shadow-lg">✉️</div>
        <h2 className="text-2xl font-bold text-text-main tracking-tight">Предпросмотр письма</h2>
        <p className="text-sm text-text-main/40 mt-1 uppercase font-bold tracking-wider">
          Так оно будет выглядеть, когда придёт
        </p>
      </div>

      {/* Конверт */}
      <Card className="relative overflow-hidden border border-brand/20 shadow-2xl">
        {/* Фон конверта */}
        <div className="absolute inset-0 bg-bg-card" />

        {/* Декоративная линия */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-brand/20" />

        {/* Марка */}
        <div className="absolute top-4 right-4">
          <div className="w-14 h-16 bg-bg-inner rounded-sm border-2 border-dashed border-brand/20 flex flex-col items-center justify-center shadow-sm">
            <span className="text-3xl filter drop-shadow-sm">{MOOD_ICONS[letter.mood]}</span>
            <span className="text-[8px] text-text-main/20 mt-1 font-bold">NCS</span>
          </div>
        </div>

        {/* Штамп */}
        <div className="absolute top-4 left-4 opacity-10 rotate-12">
          <div className="border-2 border-brand rounded-full px-3 py-1">
            <span className="text-sm text-brand font-mono font-bold">
              {new Date().toLocaleDateString("ru-RU")}
            </span>
          </div>
        </div>

        {/* Содержимое письма */}
        <div className="relative p-6 pt-8">
          {/* Мета-информация */}
          <div className="flex flex-wrap gap-2 mb-6">
            <Badge className="bg-brand/10 text-brand border-brand/20 text-[10px] uppercase font-bold tracking-wider">
              {MOOD_ICONS[letter.mood]} {MOOD_LABELS[letter.mood]}
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider text-text-main/40 border-white/5 bg-bg-inner/50">
              <Clock strokeWidth={1.5} className="w-3 h-3 text-brand" />
              {DELIVERY_LABELS[letter.deliveryInDays]}
            </Badge>
          </div>

          {/* Заголовок письма */}
          <h3 className="text-2xl font-bold text-text-main mb-4 tracking-tight">
            {letter.title}
          </h3>

          {/* Линия-разделитель */}
          <div className="w-16 h-0.5 bg-brand/20 mb-6" />

          {/* Текст письма */}
          <div className="prose prose-invert max-w-none">
            <p className="text-text-main/70 whitespace-pre-wrap leading-relaxed text-base italic border-l-2 border-brand/10 pl-4">
              {letter.content}
            </p>
          </div>

          {/* Информация о доставке */}
          <div className="mt-8 pt-6 border-t border-dashed border-white/5">
            <div className="flex items-start gap-3 text-text-main/40">
              <Calendar strokeWidth={1.5} className="w-5 h-5 mt-0.5 flex-shrink-0 text-brand" />
              <div>
                <p className="text-sm uppercase font-bold tracking-wider">
                  Будет доставлено:{" "}
                  <span className="text-text-main/80">
                    {deliveryDate.toLocaleDateString("ru-RU", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </p>
                <p className="text-xs mt-1">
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
      <div className="bg-brand/5 rounded-2xl p-4 border border-brand/10">
        <div className="flex items-start gap-3">
          <Sparkles strokeWidth={1.5} className="w-5 h-5 text-brand mt-0.5 flex-shrink-0" />
          <div className="text-sm text-text-main/60">
            <p className="font-bold text-text-main/80 mb-1 uppercase text-xs tracking-wider">Как это работает:</p>
            <ul className="space-y-1 list-disc list-inside text-xs leading-relaxed">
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
        <Button variant="outline" className="flex-1 rounded-2xl font-bold uppercase tracking-widest text-xs" onClick={onEdit}>
          <Edit3 className="w-4 h-4 mr-2 text-brand" />
          Изменить
        </Button>
        <Button
          className="flex-1 rounded-2xl font-bold uppercase tracking-widest text-xs bg-brand text-white shadow-lg shadow-brand/20"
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
              В будущее
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

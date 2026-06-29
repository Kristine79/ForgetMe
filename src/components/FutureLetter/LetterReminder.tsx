/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import React, { useState, useEffect } from "react";
import {
  Bell,
  BellOff,
  Clock,
  Calendar,
  Mail,
  X,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import type {
  FutureLetter,
  LetterReminder as LetterReminderType,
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

interface LetterReminderProps {
  reminders: LetterReminderType[];
  onDismiss?: (letterId: string) => void;
  onView?: (letterId: string) => void;
  onSnooze?: (letterId: string) => void;
}

export const LetterReminder: React.FC<LetterReminderProps> = ({
  reminders,
  onDismiss,
  onView,
  onSnooze,
}) => {
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [snoozedIds, setSnoozedIds] = useState<Set<string>>(new Set());

  const activeReminders = reminders.filter(
    (r) => !dismissedIds.has(r.letterId) && !snoozedIds.has(r.letterId),
  );

  const handleDismiss = (letterId: string) => {
    setDismissedIds((prev) => new Set([...prev, letterId]));
    onDismiss?.(letterId);
  };

  const handleSnooze = (letterId: string) => {
    setSnoozedIds((prev) => new Set([...prev, letterId]));
    onSnooze?.(letterId);
    // Автоматически показать снова через час
    setTimeout(
      () => {
        setSnoozedIds((prev) => {
          const next = new Set(prev);
          next.delete(letterId);
          return next;
        });
      },
      60 * 60 * 1000,
    );
  };

  if (activeReminders.length === 0) return null;

  return (
    <div className="space-y-2">
      {/* Заголовок напоминаний */}
      <div className="flex items-center gap-2 px-1">
        <Bell strokeWidth={1.5} className="w-4 h-4 text-brand animate-pulse" />
        <h3 className="text-xs font-bold uppercase tracking-widest text-text-main/40">
          Напоминания о письмах
        </h3>
        <Badge className="bg-brand/10 text-brand border-brand/20 text-[10px] uppercase font-bold tracking-wider">
          {activeReminders.length}
        </Badge>
      </div>

      {/* Список напоминаний */}
      {activeReminders.slice(0, 3).map((reminder) => {
        const isUrgent = reminder.daysLeft <= 1;
        const isSoon = reminder.daysLeft <= 3;

        return (
          <Card
            key={reminder.letterId}
            className={`relative overflow-hidden transition-all hover:shadow-md ${
              isUrgent
                ? "border-l-4 border-l-red-500 bg-red-500/5"
                : isSoon
                  ? "border-l-4 border-l-brand bg-brand/5"
                  : "border-l-4 border-l-brand/50"
            }`}
          >
            <div className="p-3">
              <div className="flex items-start gap-3">
                {/* Иконка */}
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    isUrgent
                      ? "bg-red-500/10"
                      : "bg-brand/10"
                  }`}
                >
                  {isUrgent ? (
                    <Sparkles strokeWidth={1.5} className="w-5 h-5 text-red-500 animate-pulse" />
                  ) : isSoon ? (
                    <Clock strokeWidth={1.5} className="w-5 h-5 text-brand" />
                  ) : (
                    <Mail strokeWidth={1.5} className="w-5 h-5 text-brand" />
                  )}
                </div>

                {/* Информация */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-base text-text-main truncate tracking-tight">
                      {reminder.title}
                    </h4>
                  </div>

                  <p className="text-[11px] text-text-main/30 mt-1 uppercase font-bold tracking-wider">
                    {isUrgent ? (
                      <span className="text-red-500 font-bold">
                        🔔 Доставка сегодня!
                      </span>
                    ) : isSoon ? (
                      <span className="text-brand">
                        Доставка через {reminder.daysLeft}{" "}
                        {reminder.daysLeft === 1 ? "день" : "дня"}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Calendar strokeWidth={1.5} className="w-3 h-3 text-brand" />
                        {new Date(reminder.deliveryDate).toLocaleDateString(
                          "ru-RU",
                          {
                            day: "numeric",
                            month: "long",
                          },
                        )}{" "}
                        · {reminder.daysLeft} дней
                      </span>
                    )}
                  </p>

                  {/* Прогресс-бар */}
                  <div className="mt-2 w-full bg-bg-inner rounded-full h-1">
                    <div
                      className={`h-1 rounded-full transition-all ${
                        isUrgent
                          ? "bg-red-500"
                          : "bg-brand"
                      }`}
                      style={{
                        width: `${Math.min(100, (reminder.daysLeft > 0 ? (30 - reminder.daysLeft) / 30 : 1) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Кнопки действий */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 hover:bg-brand/10 hover:text-brand"
                    onClick={() => onView?.(reminder.letterId)}
                    title="Посмотреть письмо"
                  >
                    <ChevronRight strokeWidth={2} className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 hover:bg-bg-inner"
                    onClick={() => handleSnooze(reminder.letterId)}
                    title="Напомнить позже"
                  >
                    <BellOff className="w-4 h-4 text-text-main/20" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 hover:bg-red-500/10 hover:text-red-500"
                    onClick={() => handleDismiss(reminder.letterId)}
                    title="Закрыть"
                  >
                    <X strokeWidth={1.5} className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        );
      })}

      {/* Показать все */}
      {activeReminders.length > 3 && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs font-bold uppercase tracking-widest text-brand"
        >
          Показать все ({activeReminders.length})
        </Button>
      )}
    </div>
  );
};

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
        <Bell strokeWidth={1.5} className="w-4 h-4 text-purple-500 animate-pulse" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-400">
          Напоминания о письмах
        </h3>
        <Badge className="bg-purple-100 dark:bg-purple-900/50 text-purple-400 dark:text-purple-300 text-sm">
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
                ? "border-l-4 border-l-red-400 bg-red-50/30 dark:bg-red-950/10"
                : isSoon
                  ? "border-l-4 border-l-purple-400 bg-purple-50/30 dark:bg-purple-950/10"
                  : "border-l-4 border-l-purple-400"
            }`}
          >
            <div className="p-3">
              <div className="flex items-start gap-3">
                {/* Иконка */}
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    isUrgent
                      ? "bg-red-100 dark:bg-red-900/30"
                      : isSoon
                        ? "bg-purple-100 dark:bg-purple-900/30"
                        : "bg-purple-100 dark:bg-purple-900/30"
                  }`}
                >
                  {isUrgent ? (
                    <Sparkles strokeWidth={1.5} className="w-5 h-5 text-red-500 animate-pulse" />
                  ) : isSoon ? (
                    <Clock strokeWidth={1.5} className="w-5 h-5 text-purple-500" />
                  ) : (
                    <Mail strokeWidth={1.5} className="w-5 h-5 text-purple-500" />
                  )}
                </div>

                {/* Информация */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-base text-zinc-800 dark:text-zinc-200 truncate">
                      {reminder.title}
                    </h4>
                  </div>

                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {isUrgent ? (
                      <span className="text-red-500 dark:text-red-400 font-medium">
                        🔔 Доставка сегодня!
                      </span>
                    ) : isSoon ? (
                      <span className="text-purple-500 dark:text-purple-400">
                        Доставка через {reminder.daysLeft}{" "}
                        {reminder.daysLeft === 1 ? "день" : "дня"}
                      </span>
                    ) : (
                      <span>
                        <Calendar strokeWidth={1.5} className="w-3 h-3 inline mr-1" />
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
                  <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1">
                    <div
                      className={`h-1 rounded-full transition-all ${
                        isUrgent
                          ? "bg-red-400"
                          : isSoon
                            ? "bg-purple-400"
                            : "bg-purple-400"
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
                    className="h-8 w-8 p-0"
                    onClick={() => onView?.(reminder.letterId)}
                    title="Посмотреть письмо"
                  >
                    <ChevronRight strokeWidth={1.5} className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => handleSnooze(reminder.letterId)}
                    title="Напомнить позже"
                  >
                    <BellOff className="w-4 h-4 text-zinc-400" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => handleDismiss(reminder.letterId)}
                    title="Закрыть"
                  >
                    <X strokeWidth={1.5} className="w-4 h-4 text-zinc-400" />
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
          className="w-full text-sm text-purple-500"
        >
          Показать все напоминания ({activeReminders.length})
        </Button>
      )}
    </div>
  );
};

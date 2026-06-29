/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import React, { useState, useEffect } from "react";
import {
  Mail,
  MailOpen,
  Clock,
  Lock,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import type { FutureLetter } from "../../types/letters";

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
    className={`bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border border-white/5 text-text-main ${className || ""}`}
    {...props}
  />
));
Card.displayName = "Card";

interface LetterEnvelopeProps {
  letter: FutureLetter;
  onClick?: () => void;
  animation?: "sealed" | "opening" | "opened";
}

const MOOD_COLORS: Record<string, string> = {
  hopeful: " ",
  grateful: " ",
  determined: " ",
  honest: " ",
  forgiving: " ",
};

const MOOD_EMOJIS: Record<string, string> = {
  hopeful: "💙",
  grateful: "🙏",
  determined: "✨",
  honest: "💭",
  forgiving: "🕊️",
};

export const LetterEnvelope: React.FC<LetterEnvelopeProps> = ({
  letter,
  onClick,
  animation = "sealed",
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);

  const isDelivered = letter.isRead || letter.deliveryDate <= Date.now();
  const daysLeft = Math.max(
    0,
    Math.ceil((letter.deliveryDate - Date.now()) / (24 * 60 * 60 * 1000)),
  );
  const gradient = MOOD_COLORS[letter.mood] || " ";

  useEffect(() => {
    if (animation === "opening") {
      setIsAnimating(true);
      setShowSparkles(true);
      const timer = setTimeout(() => {
        setIsAnimating(false);
        setShowSparkles(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [animation]);

  if (animation === "opened") {
    // Открытое письмо
    return (
      <Card
        className={`relative overflow-hidden cursor-pointer hover:shadow-lg transition-all border border-white/5 bg-bg-inner/30`}
        onClick={onClick}
      >
        <div
          className={`absolute inset-0 bg-brand/10 ${gradient} opacity-10`}
        />
        <div className="relative p-4">
          <div className="flex items-start gap-4">
            <div className="text-4xl filter drop-shadow-md">{MOOD_EMOJIS[letter.mood] || "💌"}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-text-main truncate tracking-tight">
                   {letter.title}
                </h3>
                {letter.reaction && (
                  <span className="text-xl">{letter.reaction}</span>
                )}
              </div>
              <p className="text-sm text-text-main/40 mt-1 line-clamp-2 leading-relaxed">
                {letter.content}
              </p>
              <div className="flex items-center gap-2 mt-3">
                <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-wider text-brand border-brand/20 bg-brand/5">
                  <MailOpen className="w-3 h-3 mr-1" />
                  Прочитано{" "}
                  {letter.readAt
                    ? new Date(letter.readAt).toLocaleDateString("ru-RU")
                    : ""}
                </Badge>
              </div>
            </div>
            <ChevronRight strokeWidth={2} className="w-5 h-5 text-brand/50 flex-shrink-0 mt-1" />
          </div>
        </div>
      </Card>
    );
  }

  // Запечатанный конверт
  return (
    <Card
      className={`relative overflow-hidden cursor-pointer transition-all duration-500 ${
        isAnimating
          ? "scale-105 shadow-2xl"
          : "hover:shadow-lg hover:-translate-y-0.5"
      } ${isDelivered ? "border-brand/40 bg-bg-inner/50" : "border-white/5 bg-bg-card"}`}
      onClick={onClick}
    >
      {/* Фон */}
      <div
        className={`absolute inset-0 bg-brand/10 ${gradient} ${
          isDelivered ? "opacity-20" : "opacity-5"
        } transition-opacity duration-500`}
      />

      {/* Эффект открытия */}
      {isAnimating && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="text-6xl animate-bounce">✉️</div>
        </div>
      )}

      {/* Частицы */}
      {showSparkles && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-fall"
              style={{
                left: `${10 + Math.random() * 80}%`,
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${1 + Math.random() * 2}s`,
                fontSize: `${1 + Math.random()}rem`,
              }}
            >
              ✨
            </div>
          ))}
        </div>
      )}

      {/* Содержимое */}
      <div
        className={`relative p-4 ${isAnimating ? "opacity-0" : "opacity-100"} transition-opacity`}
      >
        {/* Печать */}
        <div className="absolute top-3 right-3">
          {isDelivered ? (
            <div className="w-10 h-10 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center animate-pulse">
              <Sparkles strokeWidth={1.5} className="w-5 h-5 text-brand" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-full bg-bg-inner border border-white/5 flex items-center justify-center">
              <Lock strokeWidth={1.5} className="w-4 h-4 text-text-main/20" />
            </div>
          )}
        </div>

        {/* Иконка конверта */}
        <div className="mb-3">
          <div
            className={`text-4xl transition-all duration-300 filter drop-shadow-md ${
              isDelivered ? "animate-bounce" : ""
            }`}
          >
            {isDelivered ? "💌" : "✉️"}
          </div>
        </div>

        {/* Информация */}
        <div>
          <h3 className="font-bold text-text-main truncate pr-12 tracking-tight">
            {letter.title}
          </h3>

          <div className="flex items-center gap-2 mt-2">
            {isDelivered ? (
              <Badge className="bg-brand/10 text-brand border-brand/20 text-[10px] uppercase font-bold tracking-wider">
                <MailOpen className="w-3 h-3 mr-1" />
                Доставлено
              </Badge>
            ) : (
              <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-wider text-text-main/40 border-white/5">
                <Clock strokeWidth={1.5} className="w-3 h-3 mr-1 text-brand" />
                {daysLeft === 0
                  ? "Сегодня"
                  : daysLeft === 1
                    ? "Завтра"
                    : `${daysLeft} ${daysLeft < 5 ? "дня" : "дней"}`}
              </Badge>
            )}
            <Badge variant="outline" className="text-[10px] border-white/5 bg-bg-inner/50">
              {MOOD_EMOJIS[letter.mood]}
            </Badge>
          </div>

          {/* Дата */}
          <p className="text-[11px] text-text-main/30 mt-3 font-medium uppercase tracking-wider">
            {isDelivered
              ? `Доставлено: ${new Date(letter.deliveryDate).toLocaleDateString(
                  "ru-RU",
                  {
                    day: "numeric",
                    month: "long",
                  },
                )}`
              : `Будет доставлено: ${new Date(
                  letter.deliveryDate,
                ).toLocaleDateString("ru-RU", {
                  day: "numeric",
                  month: "long",
                })}`}
          </p>
        </div>

        {/* Индикатор "новое" */}
        {isDelivered && !letter.isRead && (
          <div className="absolute bottom-3 right-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
            </span>
          </div>
        )}
      </div>
    </Card>
  );
};

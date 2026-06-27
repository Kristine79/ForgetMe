import React from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { CATEGORIES } from "../../data/cardDecks";
import type { Card } from "../../types/cardDeck";

const Badge = ({ children, variant, className, ...props }: any) => {
  return (
    <div
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ""}`}
      {...props}
    >
      {children}
    </div>
  );
};

const UICard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={`rounded-2xl border border-zinc-200 bg-white text-zinc-950 shadow dark:border-zinc-800 dark:bg-[#0f0f0f] dark:text-zinc-50 ${className || ""}`}
    {...props}
  />
));
UICard.displayName = "Card";

interface CardOfTheDayProps {
  card: Card;
  onView?: () => void;
}

export const CardOfTheDay: React.FC<CardOfTheDayProps> = ({ card, onView }) => {
  const category = CATEGORIES.find((c) => c.id === card.category);

  return (
    <UICard
      className={`p-4 bg-purple-500/10 ${category?.gradient || " "} text-white cursor-pointer hover:shadow-xl transition-all hover:scale-[1.02] border-0`}
      onClick={onView}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span className="text-sm font-medium opacity-90">Карта дня</span>
        </div>
        <Badge className="bg-white/20 border-0 text-xs backdrop-blur-sm text-white">
          {new Date().toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long",
          })}
        </Badge>
      </div>

      <div className="flex items-start gap-3">
        <div className="text-4xl">{card.front.emoji}</div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg mb-1">{card.front.title}</h3>
          <p className="text-sm opacity-90 line-clamp-2">
            {card.front.content}
          </p>
          <div className="flex items-center gap-1 mt-2 text-xs opacity-70">
            <span>Нажми, чтобы открыть</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>
      </div>

      <div className="mt-3 flex gap-1">
        <Badge className="bg-white/10 border-0 text-xs backdrop-blur-sm text-white">
          {category?.emoji} {category?.nameRu}
        </Badge>
        <Badge className="bg-white/10 border-0 text-xs backdrop-blur-sm text-white">
          {card.contentType === "reframe" && "Переосмысление"}
          {card.contentType === "exercise" && "Упражнение"}
          {card.contentType === "question" && "Вопрос"}
          {card.contentType === "mantra" && "Мантра"}
          {card.contentType === "quote" && "Цитата"}
        </Badge>
      </div>
    </UICard>
  );
};

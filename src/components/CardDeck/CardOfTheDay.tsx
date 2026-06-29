import React from "react";
import { Sparkles, ArrowRight, Smartphone, Heart, HelpCircle, Quote, RefreshCcw, Brain } from "lucide-react";
import { CATEGORIES } from "../../data/cardDecks";
import type { Card } from "../../types/cardDeck";

const Badge = ({ children, variant, className, ...props }: any) => {
  return (
    <div
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ""}`}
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
    className={`rounded-2xl border border-zinc-200 bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none text-zinc-200 ${className || ""}`}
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

  // Map content type to icon
  const getIcon = () => {
    // Special case for phone cards based on title or emoji
    if (card.front.title.toLowerCase().includes("телефон") || card.front.emoji === "📱") {
      return <Smartphone strokeWidth={1.5} className="w-6 h-6" />;
    }
    
    switch (card.contentType) {
      case "question": return <HelpCircle strokeWidth={1.5} className="w-6 h-6" />;
      case "quote": return <Quote strokeWidth={1.5} className="w-6 h-6" />;
      case "exercise": return <Brain strokeWidth={1.5} className="w-6 h-6" />;
      case "reframe": return <RefreshCcw strokeWidth={1.5} className="w-6 h-6" />;
      default: return <Sparkles strokeWidth={1.5} className="w-6 h-6" />;
    }
  };

  return (
    <UICard
      className={`p-6 bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none text-white cursor-pointer hover:shadow-2xl transition-all hover:scale-[1.01] overflow-hidden relative group`}
      onClick={onView}
    >
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-purple-500/10 transition-colors" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-purple-400">
            <Sparkles strokeWidth={1.5} className="w-4 h-4 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.15em]">
              Insight of the Day
            </span>
          </div>
          <Badge className="bg-purple-500/10 border-purple-500/20 text-purple-400">
            {new Date().toLocaleDateString("ru-RU", {
              day: "numeric",
              month: "long",
            })}
          </Badge>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0 shadow-lg shadow-purple-500/5 group-hover:scale-110 transition-transform duration-500">
            {getIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-2xl mb-1 text-zinc-100 leading-[1.35] tracking-tight">{card.front.title}</h3>
            <p className="text-base font-sans text-zinc-400 line-clamp-2 leading-relaxed">
              {card.front.content}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-2">
            <Badge className="bg-[#121212] border-zinc-800 text-zinc-400 flex items-center gap-1.5 px-3 py-1">
              <Heart strokeWidth={1.5} className="w-3 h-3 text-purple-500" />
              {category?.nameRu}
            </Badge>
            <Badge className="bg-[#121212] border-zinc-800 text-zinc-500 px-3 py-1">
              {card.contentType === "reframe" && "Мысль"}
              {card.contentType === "exercise" && "Упражнение"}
              {card.contentType === "question" && "Вопрос"}
              {card.contentType === "mantra" && "Мантра"}
              {card.contentType === "quote" && "Цитата"}
            </Badge>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-bold text-purple-400 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
            <span>Open</span>
            <ArrowRight strokeWidth={2} className="w-3 h-3" />
          </div>
        </div>
      </div>
    </UICard>
  );
};

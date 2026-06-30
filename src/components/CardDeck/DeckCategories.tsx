import React from "react";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "../../data/cardDecks";
import type { CardCategory } from "../../types/cardDeck";
import * as Icons from "lucide-react";

const CategoryIcon = ({ iconName, className = "w-6 h-6" }: { iconName: string; className?: string }) => {
  const Icon = (Icons as any)[iconName] || Icons.HelpCircle;
  return <Icon className={className} strokeWidth={1.5} />;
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

interface DeckCategoriesProps {
  onSelectCategory: (category: CardCategory) => void;
  selectedCategory?: CardCategory | null;
}

export const DeckCategories: React.FC<DeckCategoriesProps> = ({
  onSelectCategory,
  selectedCategory,
}) => {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
        📂 Категории карт
      </h3>

      <div className="grid grid-cols-2 gap-2">
        {CATEGORIES.filter((c) => c.id !== "custom").map((cat) => {
          const isSelected = selectedCategory === cat.id;

          return (
            <UICard
              key={cat.id}
              className={`p-3 cursor-pointer transition-all hover:shadow-lg relative overflow-hidden group ${
                isSelected
                  ? `ring-2 ring-purple-500/50 scale-[1.02]`
                  : ""
              }`}
              onClick={() => onSelectCategory(cat.id)}
            >
              <div className={`absolute inset-0 bg-purple-500/10 ${isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"} transition-opacity`} />
              <div className="flex items-start gap-2 relative z-10">
                <div className={`flex items-center justify-center p-2 rounded-xl bg-purple-500/10 ${isSelected ? "" : "opacity-80"}`}>
                  <CategoryIcon iconName={cat.icon || ""} className={`w-7 h-7 ${isSelected ? "text-purple-400" : "text-zinc-400"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4
                    className={`font-semibold text-base ${isSelected ? "text-purple-400" : "text-zinc-200"}`}
                  >
                    {cat.nameRu}
                  </h4>
                  <p
                    className={`text-sm mt-0.5 line-clamp-2 ${
                      isSelected
                        ? "text-purple-300/80"
                        : "text-zinc-500"
                    }`}
                  >
                    {cat.description}
                  </p>
                </div>
                {isSelected && (
                  <ArrowRight strokeWidth={1.5} className="w-4 h-4 text-purple-400 flex-shrink-0" />
                )}
              </div>
            </UICard>
          );
        })}
      </div>

      {/* Категория "Мои карты" */}
      <UICard
        className={`p-3 cursor-pointer transition-all hover:shadow-lg ${
          selectedCategory === "custom"
            ? "bg-purple-500/10   text-white ring-2 ring-white/50 scale-[1.02]"
            : "hover:bg-gray-50 dark:hover:bg-gray-800 border-dashed"
        }`}
        onClick={() => onSelectCategory("custom")}
      >
        <div className="flex items-start gap-2">
          <div className="flex items-center justify-center p-2 rounded-xl bg-purple-500/10">
            <CategoryIcon iconName="Sparkles" className={`w-7 h-7 ${selectedCategory === "custom" ? "text-purple-400" : "text-zinc-400"}`} />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-base">Мои карты</h4>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
              Карты, которые ты создал(а) сам(а)
            </p>
          </div>
        </div>
      </UICard>
    </div>
  );
};

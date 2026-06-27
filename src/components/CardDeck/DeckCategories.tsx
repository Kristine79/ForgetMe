import React from "react";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "../../data/cardDecks";
import type { CardCategory } from "../../types/cardDeck";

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
      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
        📂 Категории карт
      </h3>

      <div className="grid grid-cols-2 gap-2">
        {CATEGORIES.filter((c) => c.id !== "custom").map((cat) => {
          const isSelected = selectedCategory === cat.id;

          return (
            <UICard
              key={cat.id}
              className={`p-3 cursor-pointer transition-all hover:shadow-lg ${
                isSelected
                  ? `bg-purple-500/10 ${cat.gradient} text-white ring-2 ring-white/50 scale-[1.02]`
                  : "hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
              onClick={() => onSelectCategory(cat.id)}
            >
              <div className="flex items-start gap-2">
                <div className={`text-2xl ${isSelected ? "" : "opacity-80"}`}>
                  {cat.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <h4
                    className={`font-semibold text-sm ${isSelected ? "text-white" : "text-gray-800 dark:text-gray-200"}`}
                  >
                    {cat.nameRu}
                  </h4>
                  <p
                    className={`text-xs mt-0.5 line-clamp-2 ${
                      isSelected
                        ? "text-white/80"
                        : "text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {cat.description}
                  </p>
                </div>
                {isSelected && (
                  <ArrowRight className="w-4 h-4 text-white/70 flex-shrink-0" />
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
          <div className="text-2xl">✨</div>
          <div className="flex-1">
            <h4 className="font-semibold text-sm">Мои карты</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Карты, которые ты создал(а) сам(а)
            </p>
          </div>
        </div>
      </UICard>
    </div>
  );
};

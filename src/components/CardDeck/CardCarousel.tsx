import React, { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import { CardViewer } from "./CardViewer";
import { cardDeckService } from "../../services/cardDeckService";
import { getContextualCards } from "../../utils/cardShuffler";
import type { Card } from "../../types/cardDeck";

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

interface CardCarouselProps {
  category?: string;
  showShuffle?: boolean;
  onCardChange?: (card: Card, index: number) => void;
}

export const CardCarousel: React.FC<CardCarouselProps> = ({
  category,
  showShuffle = true,
  onCardChange,
}) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCards();
    loadUserData();
  }, [category]);

  const loadCards = async () => {
    setIsLoading(true);
    try {
      let loadedCards: Card[];
      if (category) {
        const { CARDS_BY_CATEGORY } = await import("../../data/cardDecks");
        loadedCards = CARDS_BY_CATEGORY[category] || [];
      } else {
        const state = await cardDeckService.getDeckState();
        loadedCards = getContextualCards(
          state?.recentlyViewed || [],
          state?.favoriteIds || [],
          10,
        );
      }
      setCards(loadedCards);
    } catch (error) {
      console.error("Failed to load cards:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadUserData = async () => {
    try {
      const state = await cardDeckService.getDeckState();
      setFavoriteIds(state?.favoriteIds || []);
      setRecentlyViewed(state?.recentlyViewed || []);
    } catch (error) {
      console.error("Failed to load user data:", error);
    }
  };

  const currentCard = cards[currentIndex];

  const handleNext = useCallback(() => {
    if (currentIndex < cards.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      if (currentCard) {
        cardDeckService.markAsViewed(currentCard.id);
        setRecentlyViewed((prev) => [currentCard.id, ...prev].slice(0, 50));
      }
      onCardChange?.(cards[newIndex], newIndex);
    }
  }, [currentIndex, cards, currentCard, onCardChange]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      onCardChange?.(cards[newIndex], newIndex);
    }
  }, [currentIndex, cards, onCardChange]);

  const handleShuffle = () => {
    const randomIndex = Math.floor(Math.random() * cards.length);
    setCurrentIndex(randomIndex);
    onCardChange?.(cards[randomIndex], randomIndex);
  };

  const handleFavoriteToggle = async () => {
    if (currentCard) {
      const isFav = await cardDeckService.toggleFavorite(currentCard.id);
      if (isFav) {
        setFavoriteIds((prev) => [...prev, currentCard.id]);
      } else {
        setFavoriteIds((prev) => prev.filter((id) => id !== currentCard.id));
      }
    }
  };

  // Обработка клавиш
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext();
      else if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin text-4xl">🃏</div>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-3">🃏</div>
        <p className="text-zinc-500 dark:text-zinc-400">Нет доступных карт</p>
        {category && (
          <p className="text-sm text-zinc-400 mt-1">
            Попробуй другую категорию
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Прогресс-бар */}
      <div className="flex items-center justify-between px-2">
        <Badge variant="outline" className="text-sm">
          {currentIndex + 1} / {cards.length}
        </Badge>

        {showShuffle && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShuffle}
            className="text-sm"
          >
            <Shuffle className="w-3 h-3 mr-1" />
            Случайная
          </Button>
        )}
      </div>

      {/* Карта */}
      {currentCard && (
        <CardViewer
          card={currentCard}
          onNext={handleNext}
          onPrev={handlePrev}
          hasNext={currentIndex < cards.length - 1}
          hasPrev={currentIndex > 0}
          isFavorite={favoriteIds.includes(currentCard.id)}
          onFavoriteToggle={handleFavoriteToggle}
        />
      )}

      {/* Точки-индикаторы */}
      <div className="flex justify-center gap-1.5">
        {cards.slice(0, Math.min(cards.length, 10)).map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              i === currentIndex
                ? "bg-purple-500 w-4"
                : "bg-gray-300 dark:bg-gray-600 hover:bg-gray-400"
            }`}
          />
        ))}
        {cards.length > 10 && (
          <span className="text-sm text-zinc-400 ml-1">
            +{cards.length - 10}
          </span>
        )}
      </div>
    </div>
  );
};

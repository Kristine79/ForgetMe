import React, { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  LayoutGrid,
  Sparkles,
  Heart,
  Plus,
  Clock,
  Shuffle,
  TrendingUp,
  Flame,
  Sunrise,
  Moon,
  Zap,
  CloudRain,
  Gem,
  Camera,
  HeartHandshake,
  Shield,
  Search,
} from "lucide-react";
import { motion } from "motion/react";
import { cardDeckService } from "../../services/cardDeckService";

const CategoryIcon = ({ iconName, className = "w-6 h-6" }: { iconName: string; className?: string }) => {
  const icons: Record<string, any> = {
    Flame,
    Sunrise,
    Moon,
    Zap,
    CloudRain,
    Heart,
    Gem,
    Shield,
    Camera,
    HeartHandshake,
    Sparkles,
    Search,
  };
  const Icon = icons[iconName] || Sparkles;
  return (
    <motion.div
      animate={{ scale: [1, 1.1, 1] }}
      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
    >
      <Icon className={className} strokeWidth={1.5} />
    </motion.div>
  );
};
import { getContextualCards, shuffle } from "../../utils/cardShuffler";
import { CATEGORIES, CARDS_BY_CATEGORY } from "../../data/cardDecks";
import { CardViewer } from "./CardViewer";
import { CardOfTheDay } from "./CardOfTheDay";
import { CreateCard } from "./CreateCard";
import type { Card, CardCategory } from "../../types/cardDeck";

const Button = ({ children, variant, size, className, ...props }: any) => {
  const base =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer";
  const variants: any = {
    ghost: "hover:bg-bg-inner text-text-main/70 hover:text-text-main",
    outline: "border border-white/5 hover:bg-bg-inner text-text-main",
    default: "bg-brand text-white hover:bg-brand-dark",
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
      className={`inline-flex items-center rounded-full border border-white/5 px-2.5 py-0.5 text-sm font-bold tracking-tight text-text-main ${className || ""}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardDeckTab: React.FC = () => {
  const [activeTab, setActiveTab] = useState("daily");
  const [selectedCategory, setSelectedCategory] = useState<CardCategory | null>(
    null,
  );
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showCreateCard, setShowCreateCard] = useState(false);

  React.useEffect(() => {
    cardDeckService.ensureDailyCard().catch(console.error);
  }, []);

  const deckState = useLiveQuery(async () => {
    try {
      return await cardDeckService.getDeckState();
    } catch (e) {
      console.error("Dexie query error:", e);
      return null;
    }
  }, []);

  const contextualCards = React.useMemo(() => {
    return getContextualCards(
      deckState?.recentlyViewed || [],
      deckState?.favoriteIds || [],
      10,
    );
  }, [deckState?.recentlyViewed, deckState?.favoriteIds]);

  const categoryCards = selectedCategory
    ? [
        ...(CARDS_BY_CATEGORY[selectedCategory] || []),
        ...(deckState?.customCards?.filter(
          (c) => c.category === selectedCategory,
        ) || []),
      ]
    : [];

  const currentCards =
    activeTab === "context"
      ? contextualCards
      : activeTab === "favorites"
        ? (deckState?.favoriteIds
            ?.map((id) => {
              const allCards = [
                ...Object.values(CARDS_BY_CATEGORY).flat(),
                ...(deckState?.customCards || []),
              ];
              return allCards.find((c) => c.id === id);
            })
            .filter(Boolean) as Card[])
        : categoryCards;

  const currentCard = currentCards[currentCardIndex] || null;

  const handleNext = () => {
    if (currentCardIndex < currentCards.length - 1) {
      setCurrentCardIndex((prev) => prev + 1);
    }
    if (currentCard) {
      cardDeckService.markAsViewed(currentCard.id);
    }
  };

  const handlePrev = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex((prev) => prev - 1);
    }
  };

  const handleFavoriteToggle = async () => {
    if (currentCard) {
      await cardDeckService.toggleFavorite(currentCard.id);
    }
  };

  const handleRandomCard = () => {
    setCurrentCardIndex(Math.floor(Math.random() * currentCards.length));
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Хедер */}
      <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5">
        <div>
          <h2 className="text-2xl font-bold text-text-main">
            Карты осознанности
          </h2>
          <p className="text-base text-text-main/50 mt-1">
            Мудрость и упражнения на каждый случай
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowCreateCard(true)}
          className="mt-4 w-full sm:w-auto"
        >
          <Plus strokeWidth={1.5} className="w-4 h-4 mr-1 text-brand" />
          Создать
        </Button>
      </div>

      {/* Tabs list (custom simplified version) */}
      <div className="flex p-1 bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border-none p-1.5 shadow-inner overflow-x-auto no-scrollbar">
        {[
          { id: "daily", icon: Sparkles, label: "Дня" },
          { id: "context", icon: Shuffle, label: "Контекст" },
          { id: "categories", icon: LayoutGrid, label: "Категории" },
          { id: "favorites", icon: Heart, label: "Избранные" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setCurrentCardIndex(0);
            }}
            className={`flex items-center whitespace-nowrap px-4 py-2 text-sm font-bold uppercase tracking-wider rounded-xl transition-colors flex-1 justify-center cursor-pointer ${
              activeTab === tab.id
                ? "bg-bg-inner text-brand shadow-sm"
                : "text-text-main/40 hover:text-text-main hover:bg-bg-inner/50"
            }`}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="pt-2">
        {activeTab === "daily" && (
          <div className="space-y-6">
            {deckState?.cardOfTheDay ? (
              <CardViewer
                card={deckState.cardOfTheDay}
                isFavorite={deckState.favoriteIds?.includes(
                  deckState.cardOfTheDay.id,
                )}
                onFavoriteToggle={() =>
                  cardDeckService.toggleFavorite(deckState.cardOfTheDay!.id)
                }
              />
            ) : (
              <div className="animate-pulse bg-bg-card h-96 rounded-2xl"></div>
            )}

            {deckState?.cardOfTheDay && (
              <div className="mt-8">
                <h3 className="text-2xl font-bold tracking-tight text-text-main mb-4 px-2">
                  Категории
                </h3>
                <div className="grid grid-cols-2 gap-3">
                    {CATEGORIES.filter((c) => c.id !== "custom")
                      .slice(0, 4)
                      .map((cat) => (
                        <div
                          key={cat.id}
                          className={`p-4 rounded-2xl cursor-pointer hover:shadow-lg transition-all bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none relative overflow-hidden group`}
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            setCurrentCardIndex(0);
                            setActiveTab("categories");
                          }}
                        >
                          <div className={`absolute inset-0 bg-brand/10 opacity-0 group-hover:opacity-100 transition-opacity`} />
                          <div className="relative z-10">
                            <div className="mx-auto bg-brand/10 text-brand p-3 rounded-full w-12 h-12 flex items-center justify-center mb-3 border border-brand/20 group-hover:bg-brand/20 transition-colors">
                              <CategoryIcon iconName={cat.icon || ""} className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-sm text-text-main text-center">{cat.nameRu}</h3>
                          </div>
                        </div>
                      ))}
                  <button
                    onClick={() => setActiveTab("categories")}
                    className="col-span-2 p-3 text-center text-sm font-bold uppercase tracking-wider text-text-main/40 bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border-none hover:bg-bg-inner transition-colors cursor-pointer"
                  >
                    Посмотреть все категории →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "context" && (
          <div>
            {currentCard ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center px-2">
                  <Badge variant="outline">
                    {currentCardIndex + 1} / {currentCards.length}
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={handleRandomCard}>
                    <Shuffle className="w-4 h-4 mr-2 text-brand" /> Случайно
                  </Button>
                </div>
                <CardViewer
                  card={currentCard}
                  onNext={handleNext}
                  onPrev={handlePrev}
                  hasNext={currentCardIndex < currentCards.length - 1}
                  hasPrev={currentCardIndex > 0}
                  isFavorite={deckState?.favoriteIds?.includes(currentCard.id)}
                  onFavoriteToggle={handleFavoriteToggle}
                />
              </div>
            ) : (
              <div className="text-center py-12 text-text-main/40">
                <Shuffle className="w-8 h-8 mx-auto mb-3 opacity-50" />
                <p>Нет подходящих карт для текущего контекста.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "categories" &&
          (selectedCategory ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center px-2">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="text-base text-brand hover:text-brand-dark font-medium cursor-pointer"
                >
                  ← Назад к категориям
                </button>
                <Badge variant="outline">
                  {currentCardIndex + 1} / {currentCards.length}
                </Badge>
              </div>
              {currentCard ? (
                <CardViewer
                  card={currentCard}
                  onNext={handleNext}
                  onPrev={handlePrev}
                  hasNext={currentCardIndex < currentCards.length - 1}
                  hasPrev={currentCardIndex > 0}
                  isFavorite={deckState?.favoriteIds?.includes(currentCard.id)}
                  onFavoriteToggle={handleFavoriteToggle}
                />
              ) : (
                <div className="text-center py-12 text-text-main/30">
                  В этой категории пока нет карт.
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  className={`p-4 rounded-2xl cursor-pointer hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none relative overflow-hidden group`}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setCurrentCardIndex(0);
                  }}
                >
                  <div className="absolute inset-0 bg-brand/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative z-10">
                    <div className="bg-brand/10 text-brand p-3.5 rounded-full w-14 h-14 flex items-center justify-center mb-4 border border-brand/20 group-hover:bg-brand/20 transition-colors">
                      <CategoryIcon iconName={cat.icon || ""} className="w-7 h-7" />
                    </div>
                    <h3 className="font-bold text-lg leading-tight text-text-main">
                      {cat.nameRu}
                    </h3>
                    <p className="text-sm text-text-main/40 mt-2 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ))}

        {activeTab === "favorites" && (
          <div>
            {currentCards.length > 0 && currentCard ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center px-2">
                  <Badge variant="outline">
                    <Heart strokeWidth={1.5} className="w-3 h-3 mr-1 fill-current text-red-500" />
                    {currentCardIndex + 1} / {currentCards.length}
                  </Badge>
                </div>
                <CardViewer
                  card={currentCard}
                  onNext={handleNext}
                  onPrev={handlePrev}
                  hasNext={currentCardIndex < currentCards.length - 1}
                  hasPrev={currentCardIndex > 0}
                  isFavorite={true}
                  onFavoriteToggle={handleFavoriteToggle}
                />
              </div>
            ) : (
              <div className="text-center py-16 bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border-none">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-brand/10 text-brand rounded-full flex items-center justify-center">
                    <Heart strokeWidth={1.5} className="w-8 h-8" />
                  </div>
                </div>
                <p className="text-text-main/60 font-medium">
                  Пока нет избранных карт
                </p>
                <p className="text-base text-text-main/30 mt-2 max-w-xs mx-auto">
                  Нажимай на сердечко на понравившихся картах, чтобы сохранить
                  их здесь
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Модальное окно создания карты */}
      {showCreateCard && (
        <CreateCard
          onSave={async (card) => {
            await cardDeckService.saveCustomCard(card);
            setShowCreateCard(false);
          }}
          onClose={() => setShowCreateCard(false)}
        />
      )}
    </div>
  );
};

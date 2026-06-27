import type { Card, CardCategory } from "../types/cardDeck";
import { CARDS_BY_CATEGORY, ALL_BUILT_IN_CARDS } from "../data/cardDecks";

/**
 * Перемешать массив (алгоритм Фишера-Йетса)
 */
export const shuffle = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Получить случайную карту из категории
 */
export const getRandomCard = (category: CardCategory): Card | null => {
  const cards = CARDS_BY_CATEGORY[category];
  if (!cards || cards.length === 0) return null;
  return cards[Math.floor(Math.random() * cards.length)];
};

/**
 * Получить карту дня (с учётом даты)
 */
export const getCardOfTheDay = (
  dateStr: string,
  customCards: Card[] = [],
): Card => {
  // Используем дату как сид для детерминированного выбора
  const seed = dateStr
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const allCards = [...ALL_BUILT_IN_CARDS, ...customCards];
  const index = seed % allCards.length;

  return allCards[index];
};

/**
 * Получить карты, отсортированные по релевантности
 * (на основе времени суток, дня недели и истории пользователя)
 */
export const getContextualCards = (
  recentlyViewed: string[],
  favoriteIds: string[],
  count: number = 5,
): Card[] => {
  const hour = new Date().getHours();
  let preferredCategory: CardCategory;

  // Определяем категорию по времени суток
  if (hour >= 5 && hour < 9) preferredCategory = "morning";
  else if (hour >= 22 || hour < 3) preferredCategory = "insomnia";
  else preferredCategory = "strength";

  // Получаем карты из предпочитаемой категории
  let cards = [...(CARDS_BY_CATEGORY[preferredCategory] || [])];

  // Добавляем избранные
  const favoriteCards = ALL_BUILT_IN_CARDS.filter((c) =>
    favoriteIds.includes(c.id),
  );
  cards = [...favoriteCards, ...cards];

  // Убираем недавно просмотренные
  cards = cards.filter((c) => !recentlyViewed.includes(c.id));

  // Перемешиваем и берём нужное количество
  return shuffle(cards).slice(0, count);
};

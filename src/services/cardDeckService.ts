import { cardDb } from '../utils/cardDb';
import { getCardOfTheDay } from '../utils/cardShuffler';
import type { Card, CustomCard, DeckStats, CardCategory } from '../types/cardDeck';
import { ALL_BUILT_IN_CARDS } from '../data/cardDecks';

export const cardDeckService = {
  // Получить состояние колоды
  async getDeckState(): Promise<{
    cardOfTheDay: Card | null;
    recentlyViewed: string[];
    favoriteIds: string[];
    customCards: CustomCard[];
    stats: DeckStats;
  }> {
    const state = await cardDb.deckState.get('main');
    const customCards = await cardDb.customCards.toArray();
    
    const today = new Date().toISOString().split('T')[0];
    
    let cardOfTheDay: Card | null = null;
    if (state && state.cardOfTheDayDate === today && state.cardOfTheDayId) {
      // Найти карту по ID
      const allCards = [...ALL_BUILT_IN_CARDS, ...customCards];
      cardOfTheDay = allCards.find(c => c.id === state.cardOfTheDayId) || null;
    } else {
       // if we haven't initialized today's card, generate it temporarily without saving
       cardOfTheDay = getCardOfTheDay(today, customCards);
    }
    
    return {
      cardOfTheDay,
      recentlyViewed: state?.recentlyViewed || [],
      favoriteIds: state?.favoriteIds || [],
      customCards,
      stats: state?.stats || this.getDefaultStats(),
    };
  },

  async ensureDailyCard(): Promise<void> {
    const state = await cardDb.deckState.get('main');
    const customCards = await cardDb.customCards.toArray();
    const today = new Date().toISOString().split('T')[0];

    if (!state || state.cardOfTheDayDate !== today) {
      const cardOfTheDay = getCardOfTheDay(today, customCards);
      await cardDb.deckState.put({
        id: 'main',
        cardOfTheDayId: cardOfTheDay.id,
        cardOfTheDayDate: today,
        recentlyViewed: state?.recentlyViewed || [],
        favoriteIds: state?.favoriteIds || [],
        stats: state?.stats || this.getDefaultStats(),
      });
    }
  },

  // Добавить в просмотренные
  async markAsViewed(cardId: string): Promise<void> {
    const state = await cardDb.deckState.get('main');
    const recentlyViewed = [cardId, ...(state?.recentlyViewed || [])]
      .filter((id, i, arr) => arr.indexOf(id) === i)
      .slice(0, 50); // Максимум 50
    
    const today = new Date().toISOString().split('T')[0];
    const stats = state?.stats || this.getDefaultStats();
    
    await cardDb.deckState.put({
      id: 'main',
      cardOfTheDayId: state?.cardOfTheDayId || '',
      cardOfTheDayDate: state?.cardOfTheDayDate || today,
      recentlyViewed,
      favoriteIds: state?.favoriteIds || [],
      stats: {
        ...stats,
        totalCardsViewed: stats.totalCardsViewed + 1,
        lastViewDate: today,
        streak: stats.lastViewDate === this.getYesterday() ? stats.streak + 1 : 1,
      },
    });
  },

  // Переключить избранное
  async toggleFavorite(cardId: string): Promise<boolean> {
    const state = await cardDb.deckState.get('main');
    const favorites = state?.favoriteIds || [];
    const isFavorite = favorites.includes(cardId);
    
    const newFavorites = isFavorite
      ? favorites.filter(id => id !== cardId)
      : [...favorites, cardId];
    
    const today = new Date().toISOString().split('T')[0];
    
    await cardDb.deckState.put({
      id: 'main',
      cardOfTheDayId: state?.cardOfTheDayId || '',
      cardOfTheDayDate: state?.cardOfTheDayDate || today,
      recentlyViewed: state?.recentlyViewed || [],
      favoriteIds: newFavorites,
      stats: state?.stats || this.getDefaultStats(),
    });
    
    return !isFavorite;
  },

  // Сохранить пользовательскую карту
  async saveCustomCard(card: CustomCard): Promise<void> {
    await cardDb.customCards.put(card);
  },

  // Удалить пользовательскую карту
  async deleteCustomCard(cardId: string): Promise<void> {
    await cardDb.customCards.delete(cardId);
  },

  // Обновить эффективность карты
  async rateCard(cardId: string, effectiveness: number): Promise<void> {
    const card = await cardDb.customCards.get(cardId);
    if (card) {
      await cardDb.customCards.update(cardId, { effectiveness });
    }
  },

  getDefaultStats(): DeckStats {
    return {
      totalCardsViewed: 0,
      totalCardsCreated: 0,
      mostViewedCategory: null,
      streak: 0,
      lastViewDate: '',
    };
  },

  getYesterday(): string {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  }
};

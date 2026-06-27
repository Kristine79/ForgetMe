// Категории карт
export type CardCategory =
  | 'acute_urge'
  | 'morning'
  | 'insomnia'
  | 'anger'
  | 'sadness'
  | 'loneliness'
  | 'self_worth'
  | 'future_fear'
  | 'nostalgia'
  | 'gratitude'
  | 'strength'
  | 'custom';

// Информация о категории
export interface CategoryInfo {
  id: CardCategory;
  nameRu: string;
  emoji: string;
  description: string;
  gradient: string;        // градиент для фона карты
  icon: string;            // lucide-иконка
}

// Тип контента карты
export type CardContentType =
  | 'reframe'       // Мысль → Переосмысление
  | 'exercise'      // Ситуация → Инструкция
  | 'question'      // Вопрос → Мой ответ
  | 'mantra'        // Мантра → Повторение
  | 'quote';        // Цитата → Как это про меня

// Две стороны карты
export interface CardFace {
  title: string;
  content: string;
  emoji: string;
}

// Встроенная карта
export interface BuiltInCard {
  id: string;
  category: CardCategory;
  contentType: CardContentType;
  difficulty: 1 | 2 | 3;
  tags: string[];
  
  // Две стороны
  front: CardFace;      // Проблема / Мысль / Вопрос
  back: CardFace;       // Решение / Ответ / Действие
  
  author?: string;
}

// Пользовательская карта
export interface CustomCard {
  id: string;
  category: CardCategory;
  contentType: CardContentType;
  createdAt: number;
  lastReviewedAt?: number;
  reviewCount: number;
  isFavorite: boolean;
  effectiveness: number;
  
  // Две стороны
  front: CardFace;
  back: CardFace;
  
  notes?: string;
}

// Объединённый тип
export type Card = BuiltInCard | CustomCard;

// Состояние колоды
export interface DeckState {
  id?: string;
  cardOfTheDayId?: string;
  cards?: Card[];
  cardOfTheDay?: Card | null;
  cardOfTheDayDate: string;  // YYYY-MM-DD
  recentlyViewed: string[];  // ID карт
  favoriteIds: string[];
  customCards?: CustomCard[];
  stats: DeckStats;
}

// Статистика колоды
export interface DeckStats {
  totalCardsViewed: number;
  totalCardsCreated: number;
  mostViewedCategory: CardCategory | null;
  streak: number;            // Дней подряд просмотра карты дня
  lastViewDate: string;
}

// Результат действия с картой
export interface CardActionResult {
  card: Card;
  isNew: boolean;
  isCardOfDay: boolean;
}

import Dexie, { Table } from 'dexie';
import type { DeckState, CustomCard } from '../types/cardDeck';

export class CardDatabase extends Dexie {
  deckState!: Table<DeckState, string>;
  customCards!: Table<CustomCard, string>;

  constructor() {
    super('CardDeckDB');
    this.version(1).stores({
      deckState: 'id', 
      customCards: 'id, category'
    });
  }
}

export const cardDb = new CardDatabase();

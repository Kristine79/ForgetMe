import Dexie, { Table } from "dexie";
import type { DeckState, CustomCard } from "../types/cardDeck";
import { APP_RUNTIME_KEY } from "./storageKeys";

export class CardDatabase extends Dexie {
  deckState!: Table<DeckState, string>;
  customCards!: Table<CustomCard, string>;

  constructor(name = "CardDeckDB") {
    super(name);
    this.version(1).stores({
      deckState: "id",
      customCards: "id, category",
    });
  }
}

const dbInstances = new Map<string, CardDatabase>();

function getDbByName(name: string): CardDatabase {
  let instance = dbInstances.get(name);
  if (!instance) {
    instance = new CardDatabase(name);
    dbInstances.set(name, instance);
  }
  return instance;
}

export function getRealCardDb(): CardDatabase {
  return getDbByName("CardDeckDB");
}

export function getDemoCardDb(): CardDatabase {
  return getDbByName("CardDeckDB_demo");
}

export function getActiveCardDb(): CardDatabase {
  try {
    const raw = localStorage.getItem(APP_RUNTIME_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { mode?: string };
      if (parsed?.mode === "demo") return getDemoCardDb();
    }
  } catch {
    // fall back to real db
  }
  return getRealCardDb();
}

export async function clearDemoCardDb(): Promise<void> {
  const demo = getDemoCardDb();
  await demo.deckState.clear();
  await demo.customCards.clear();
}

// Backward-compatible export: real DB only. Use getActiveCardDb() for mode-aware access.
export const cardDb = getRealCardDb();

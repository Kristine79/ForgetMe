export interface DexieStoreSpec {
  name: string;
  // Dexie store schema string is informational here; actual DB schema is owned by cardDb.
  declaredSchema?: string;
}

export interface DexieDatabaseSpec {
  name: string;
  schemaVersion: number;
  stores: DexieStoreSpec[];
}

export interface StorageRegistry {
  schemaVersion: number;
  localStorageKeys: string[];
  dexieDatabases: DexieDatabaseSpec[];
}

export const APP_SCHEMA_VERSION = 1;
export const APP_RUNTIME_KEY = 'ncs_app_runtime';
export const DEMO_NAMESPACE_PREFIX = 'ncs_demo_';
export const REAL_NAMESPACE_PREFIX = 'ncs_';
export const JOURNAL_DRAFT_KEY = 'ncs_journal_draft';

export const APP_OWNED_LOCALSTORAGE_KEYS = [
  'ncs_urges',
  'ncs_journals',
  'ncs_cards',
  'ncs_contacts',
  'ncs_triggers',
  'ncs_pin',
  'ncs_protection',
  'ncs_plans',
  'ncs_garden',
  'ncs_futureLetters',
  'ncs_letterDeliveries',
  'ncs_triggerZones',
  'ncs_locationRecords',
  'ncs_audioAnchors',
  'ncs_gamification',
  'ncs_theme',
  'onboarding_completed',
  'coachTooltipDismissed',
  'ncs_lang',
] as const;

export const LOCATION_DATA_KEYS = [
  'ncs_triggerZones',
  'ncs_locationRecords',
] as const;

export const AUDIO_METADATA_KEYS = ['ncs_audioAnchors'] as const;

export const DEXIE_DATABASE_SPECS: DexieDatabaseSpec[] = [
  {
    name: 'CardDeckDB',
    schemaVersion: 1,
    stores: [
      { name: 'deckState', declaredSchema: 'id' },
      { name: 'customCards', declaredSchema: 'id, category' },
    ],
  },
];

export const STORAGE_REGISTRY: StorageRegistry = {
  schemaVersion: APP_SCHEMA_VERSION,
  localStorageKeys: [...APP_OWNED_LOCALSTORAGE_KEYS],
  dexieDatabases: DEXIE_DATABASE_SPECS,
};

export function getKnownLocalStorageKeys(): string[] {
  return [...APP_OWNED_LOCALSTORAGE_KEYS];
}

export function getUnknownLocalStorageKeys(existingKeys: string[]): string[] {
  const known = new Set(APP_OWNED_LOCALSTORAGE_KEYS);
  return existingKeys.filter((key) => !known.has(key as (typeof APP_OWNED_LOCALSTORAGE_KEYS)[number]));
}

export function isAppOwnedKey(key: string): boolean {
  return (APP_OWNED_LOCALSTORAGE_KEYS as readonly string[]).includes(key);
}

export function toDemoKey(key: string): string {
  if (key.startsWith(DEMO_NAMESPACE_PREFIX)) return key;
  if (key.startsWith(REAL_NAMESPACE_PREFIX)) return DEMO_NAMESPACE_PREFIX + key.slice(REAL_NAMESPACE_PREFIX.length);
  return `ncs_demo_${key}`;
}

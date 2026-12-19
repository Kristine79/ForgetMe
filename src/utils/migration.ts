import { APP_SCHEMA_VERSION, getKnownLocalStorageKeys } from './storageKeys';

export const STORAGE_SCHEMA_VERSION_KEY = 'ncs_schema_version';

export interface DemoCandidateReport {
  key: string;
  total: number;
  demoCandidates: number;
  candidateIds: string[];
  criteria: string;
}

export interface MigrationDryRunReport {
  currentSchemaVersion: number | null;
  targetSchemaVersion: number;
  createdAt: string;
  demoCandidates: DemoCandidateReport[];
  notes: string[];
}

type LocalStorageLike = Pick<Storage, 'getItem'>;

function safeParseArray(raw: string | null): unknown[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getId(value: unknown): string | null {
  if (!value || typeof value !== 'object') return null;
  const id = (value as Record<string, unknown>).id;
  return typeof id === 'string' ? id : null;
}

export function readStorageSchemaVersion(storage: LocalStorageLike = window.localStorage): number | null {
  const raw = storage.getItem(STORAGE_SCHEMA_VERSION_KEY);
  if (!raw) return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
}

export function buildDemoDryRunReport(storage: LocalStorageLike = window.localStorage): MigrationDryRunReport {
  const urges = safeParseArray(storage.getItem('ncs_urges'));
  const journals = safeParseArray(storage.getItem('ncs_journals'));
  const contacts = safeParseArray(storage.getItem('ncs_contacts'));
  const triggers = safeParseArray(storage.getItem('ncs_triggers'));

  const urgeDemoIds = urges.map(getId).filter((id): id is string => !!id && id.startsWith('urge-demo-'));
  const journalDemoIds = journals.map(getId).filter((id): id is string => !!id && id.startsWith('journal-demo-'));

  const demoContactIds = contacts
    .filter((c) => {
      if (!c || typeof c !== 'object') return false;
      const r = c as Record<string, unknown>;
      const id = r.id;
      const name = r.name;
      const phone = r.phone;
      const relationship = r.relationship;
      return (
        (id === 'c-1' && name === 'Sarah (Best Friend)' && phone === '555-0192' && relationship === 'Best Friend') ||
        (id === 'c-2' && name === 'David (Brother)' && phone === '555-0143' && relationship === 'Sibling')
      );
    })
    .map(getId)
    .filter((id): id is string => !!id);

  const demoTriggerIds = triggers
    .filter((t) => {
      if (!t || typeof t !== 'object') return false;
      const r = t as Record<string, unknown>;
      return (
        (r.id === 'tr-1' && r.name === 'Instagram Profile' && r.url === 'https://instagram.com') ||
        (r.id === 'tr-2' && r.name === 'Facebook Profile' && r.url === 'https://facebook.com') ||
        (r.id === 'tr-3' && r.name === 'TikTok Feed' && r.url === 'https://tiktok.com') ||
        (r.id === 'tr-4' && r.name === 'X / Twitter' && r.url === 'https://x.com')
      );
    })
    .map(getId)
    .filter((id): id is string => !!id);

  return {
    currentSchemaVersion: readStorageSchemaVersion(storage),
    targetSchemaVersion: APP_SCHEMA_VERSION,
    createdAt: new Date().toISOString(),
    demoCandidates: [
      {
        key: 'ncs_urges',
        total: urges.length,
        demoCandidates: urgeDemoIds.length,
        candidateIds: urgeDemoIds,
        criteria: 'id starts with "urge-demo-"',
      },
      {
        key: 'ncs_journals',
        total: journals.length,
        demoCandidates: journalDemoIds.length,
        candidateIds: journalDemoIds,
        criteria: 'id starts with "journal-demo-"',
      },
      {
        key: 'ncs_contacts',
        total: contacts.length,
        demoCandidates: demoContactIds.length,
        candidateIds: demoContactIds,
        criteria: 'exact match seeded contacts c-1/c-2 (id+name+phone+relationship)',
      },
      {
        key: 'ncs_triggers',
        total: triggers.length,
        demoCandidates: demoTriggerIds.length,
        candidateIds: demoTriggerIds,
        criteria: 'exact match seeded triggers tr-1..tr-4 (id+name+url)',
      },
    ],
    notes: [
      'Dry-run only: no data was modified or deleted.',
      'System Reality Check cards (rc-*) and system triggers are not user demo-history cleanup targets.',
      `Known app-owned localStorage keys: ${getKnownLocalStorageKeys().length}.`,
    ],
  };
}

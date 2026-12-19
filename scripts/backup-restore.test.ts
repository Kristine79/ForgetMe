import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import test from 'node:test';

import { createBackupEnvelope, exportBackup, parseBackupJson, restoreBackupReplace, validateBackupEnvelope } from '../src/utils/backup';
import { APP_OWNED_LOCALSTORAGE_KEYS } from '../src/utils/storageKeys';
import { buildDemoDryRunReport } from '../src/utils/migration';

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length(): number { return this.map.size; }
  clear(): void { this.map.clear(); }
  getItem(key: string): string | null { return this.map.has(key) ? this.map.get(key)! : null; }
  key(index: number): string | null { return Array.from(this.map.keys())[index] ?? null; }
  removeItem(key: string): void { this.map.delete(key); }
  setItem(key: string, value: string): void { this.map.set(key, String(value)); }
  snapshot(): Array<[string, string]> { return Array.from(this.map.entries()).sort(); }
}

async function clearIndexedDb(): Promise<void> {
  const dbs = await indexedDB.databases?.();
  if (!dbs) return;
  await Promise.all(dbs.map((db) => new Promise<void>((resolve) => {
    if (!db.name) return resolve();
    const req = indexedDB.deleteDatabase(db.name);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  })));
}

async function seedDexieCardDeck() {
  const { cardDb } = await import('../src/utils/cardDb');
  await cardDb.open();
  await cardDb.table('deckState').clear();
  await cardDb.table('customCards').clear();
  await cardDb.table('deckState').put({ id: 'main', cardOfTheDayDate: '2026-12-18', recentlyViewed: ['a'], favoriteIds: ['b'], stats: { totalCardsViewed: 1, totalCardsCreated: 0, mostViewedCategory: null, streak: 1, lastViewDate: '2026-12-18' } });
  await cardDb.table('customCards').put({ id: 'custom-1', category: 'strength', contentType: 'mantra', createdAt: 1, reviewCount: 0, isFavorite: false, effectiveness: 0, front: { title: 't', content: 'c', emoji: 'x' }, back: { title: 't2', content: 'c2', emoji: 'y' } });
}

async function snapshotDexie() {
  const { cardDb } = await import('../src/utils/cardDb');
  await cardDb.open();
  return {
    deckState: await cardDb.table('deckState').toArray(),
    customCards: await cardDb.table('customCards').toArray(),
  };
}

test('exportBackup includes known localStorage keys and Dexie stores (including empty table)', async () => {
  await clearIndexedDb();
  const storage = new MemoryStorage();
  for (const key of APP_OWNED_LOCALSTORAGE_KEYS) storage.setItem(key, key === 'ncs_journals' ? JSON.stringify([{ id: 'journal-1', notes: 'hi' }]) : 'null');
  storage.setItem('unknown_key', 'keep-me-out-of-known-registry');
  await seedDexieCardDeck();
  const { cardDb } = await import('../src/utils/cardDb');
  await cardDb.table('customCards').clear();
  const result = await exportBackup(storage, { createdAt: '2026-01-01T00:00:00.000Z' });
  const cardDbDump = result.envelope.indexedDB.databases.find((db) => db.name === 'CardDeckDB');
  assert.ok(cardDbDump);
  assert.deepEqual(result.envelope.manifest.unknownLocalStorageKeys, ['unknown_key']);
  assert.equal(cardDbDump?.tables.find((t) => t.name === 'customCards')?.rowCount, 0);
});

test('exportBackup flags location data and missing audio blobs honestly', async () => {
  await clearIndexedDb();
  const storage = new MemoryStorage();
  storage.setItem('ncs_locationRecords', JSON.stringify([{ id: 'loc-1', coordinate: { latitude: 1, longitude: 2, timestamp: 1 }, urgeTriggered: false, urgeSurfed: false, timestamp: 1 }]));
  storage.setItem('ncs_audioAnchors', JSON.stringify([{ id: 'voice_1', type: 'voice_affirmation', name: 'A', createdAt: 1, useCount: 0, isFavorite: false, volume: 1, fadeInDuration: 0, autoPlayOnUrge: false, voiceBlob: {} }]));
  const envelope = await createBackupEnvelope(storage, { createdAt: '2026-01-01T00:00:00.000Z' });
  assert.equal(envelope.manifest.includesLocationData, true);
  assert.equal(envelope.manifest.includesAudioBlobs, false);
  assert.deepEqual(envelope.manifest.missingAudioBlobAnchorIds, ['voice_1']);
});

test('export does not modify source localStorage or Dexie data', async () => {
  await clearIndexedDb();
  const storage = new MemoryStorage();
  storage.setItem('ncs_journals', JSON.stringify([{ id: 'journal-1', notes: 'hi' }]));
  storage.setItem('unknown_key', 'must-stay');
  await seedDexieCardDeck();
  const beforeLocal = storage.snapshot();
  const beforeDexie = await snapshotDexie();
  await exportBackup(storage, { createdAt: '2026-01-01T00:00:00.000Z' });
  assert.deepEqual(storage.snapshot(), beforeLocal);
  assert.deepEqual(await snapshotDexie(), beforeDexie);
});

test('repeated export of same state is identical when createdAt is fixed', async () => {
  await clearIndexedDb();
  const storage = new MemoryStorage();
  storage.setItem('ncs_journals', JSON.stringify([{ id: 'journal-1', notes: 'hi' }]));
  await seedDexieCardDeck();
  const a = await exportBackup(storage, { createdAt: '2026-01-01T00:00:00.000Z' });
  const b = await exportBackup(storage, { createdAt: '2026-01-01T00:00:00.000Z' });
  assert.equal(a.json, b.json);
});

test('validateBackupEnvelope accepts valid backup and rejects invalid shape', async () => {
  await clearIndexedDb();
  const storage = new MemoryStorage();
  storage.setItem('ncs_journals', JSON.stringify([{ id: 'journal-1' }]));
  const result = await exportBackup(storage, { createdAt: '2026-01-01T00:00:00.000Z' });
  const parsed = parseBackupJson(result.json);
  const validation = await validateBackupEnvelope(parsed.data);
  assert.equal(validation.ok, true);
  assert.equal((await validateBackupEnvelope({ hello: 'world' })).ok, false);
});

test('validateBackupEnvelope rejects corrupted JSON / unknown version / missing section / corrupted record / checksum mismatch', async () => {
  await clearIndexedDb();
  const storage = new MemoryStorage();
  const result = await exportBackup(storage, { createdAt: '2026-01-01T00:00:00.000Z' });
  assert.ok(parseBackupJson('{"broken": ').errors.length > 0);
  assert.equal((await validateBackupEnvelope({ ...result.envelope, version: 999 } as any)).ok, false);
  const missing: any = { ...result.envelope }; delete missing.indexedDB;
  assert.equal((await validateBackupEnvelope(missing)).ok, false);
  const badRecord: any = JSON.parse(result.json); badRecord.localStorage[0] = { key: 'ncs_journals', value: 123, present: 'yes' };
  assert.equal((await validateBackupEnvelope(badRecord)).ok, false);
  const badChecksum: any = JSON.parse(result.json); badChecksum.manifest.audioAnchorsCount = 999;
  const checksumValidation = await validateBackupEnvelope(badChecksum);
  assert.equal(checksumValidation.ok, false);
  assert.ok(checksumValidation.errors.some((e) => e.message.includes('Checksum mismatch')));
});

test('export fails when Dexie read fails and does not return partial backup', async () => {
  await clearIndexedDb();
  const storage = new MemoryStorage();
  storage.setItem('ncs_journals', JSON.stringify([{ id: 'journal-1' }]));
  await seedDexieCardDeck();
  const { cardDb } = await import('../src/utils/cardDb');
  const original = cardDb.table('deckState').toArray;
  (cardDb.table('deckState') as any).toArray = async () => { throw new Error('dexie read failed'); };
  try {
    await assert.rejects(() => exportBackup(storage, { createdAt: '2026-01-01T00:00:00.000Z' }), /dexie read failed/);
  } finally {
    (cardDb.table('deckState') as any).toArray = original;
  }
});

test('restoreBackupReplace restores localStorage and Dexie and keeps unknown localStorage keys', async () => {
  await clearIndexedDb();
  const storage = new MemoryStorage();
  storage.setItem('ncs_journals', JSON.stringify([{ id: 'journal-1', notes: 'old' }]));
  storage.setItem('unknown_key', 'keep-me');
  await seedDexieCardDeck();
  const backup = await exportBackup(storage, { createdAt: '2026-01-01T00:00:00.000Z' });
  storage.setItem('ncs_journals', JSON.stringify([{ id: 'journal-2', notes: 'new' }]));
  const { cardDb } = await import('../src/utils/cardDb');
  await cardDb.table('customCards').clear();
  storage.setItem('unknown_key', 'changed');
  const report = await restoreBackupReplace(backup.json, { storage });
  assert.equal(report.ok, true);
  assert.equal(storage.getItem('ncs_journals'), JSON.stringify([{ id: 'journal-1', notes: 'old' }]));
  assert.equal(storage.getItem('unknown_key'), 'changed');
  const dexie = await snapshotDexie();
  assert.equal(dexie.customCards.length, 1);
});

test('repeat Replace is idempotent (no duplicates, same content)', async () => {
  await clearIndexedDb();
  const storage = new MemoryStorage();
  storage.setItem('ncs_journals', JSON.stringify([{ id: 'journal-1', notes: 'old' }]));
  await seedDexieCardDeck();
  const backup = await exportBackup(storage, { createdAt: '2026-01-01T00:00:00.000Z' });
  const r1 = await restoreBackupReplace(backup.json, { storage });
  const snap1 = { local: storage.snapshot(), dexie: await snapshotDexie() };
  const r2 = await restoreBackupReplace(backup.json, { storage });
  const snap2 = { local: storage.snapshot(), dexie: await snapshotDexie() };
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.deepEqual(snap2, snap1);
});

test('restoreBackupReplace rolls back on apply error (restores pre-apply state)', async () => {
  await clearIndexedDb();
  const storage = new MemoryStorage();
  storage.setItem('ncs_journals', JSON.stringify([{ id: 'journal-original', notes: 'original' }]));
  await seedDexieCardDeck();
  const backup = await exportBackup(storage, { createdAt: '2026-01-01T00:00:00.000Z' });

  // mutate current state before restore attempt
  storage.setItem('ncs_journals', JSON.stringify([{ id: 'journal-mutated', notes: 'mutated before restore' }]));
  const beforeAttempt = storage.snapshot();
  const beforeDexie = await snapshotDexie();

  const { cardDb } = await import('../src/utils/cardDb');
  const original = cardDb.table('customCards').bulkPut;
  let calls = 0;
  (cardDb.table('customCards') as any).bulkPut = async (...args: any[]) => {
    calls += 1;
    if (calls === 1) throw new Error('write failed');
    return original.apply(cardDb.table('customCards'), args as any);
  };
  try {
    const report = await restoreBackupReplace(backup.json, { storage });
    assert.equal(report.ok, false);
    assert.equal(report.rollbackAttempted, true);
    assert.equal(report.rollbackSucceeded, true);
  } finally {
    (cardDb.table('customCards') as any).bulkPut = original;
  }

  // rolled back to pre-apply state (mutated-before-restore), not to imported backup
  assert.deepEqual(storage.snapshot(), beforeAttempt);
  assert.deepEqual(await snapshotDexie(), beforeDexie);
});

test('migration dry-run report detects demo candidates without modifying data', async () => {
  const storage = new MemoryStorage();
  storage.setItem('ncs_urges', JSON.stringify([{ id: 'urge-demo-1-0' }, { id: 'urge-real-1' }]));
  storage.setItem('ncs_journals', JSON.stringify([{ id: 'journal-demo-1' }, { id: 'journal-123' }]));
  const before = storage.getItem('ncs_urges');
  const report = buildDemoDryRunReport(storage);
  assert.equal(storage.getItem('ncs_urges'), before);
  assert.deepEqual(report.demoCandidates.find((r) => r.key === 'ncs_urges')?.candidateIds, ['urge-demo-1-0']);
});

import { cardDb } from './cardDb';
import {
  APP_SCHEMA_VERSION,
  DEXIE_DATABASE_SPECS,
  LOCATION_DATA_KEYS,
  getKnownLocalStorageKeys,
  getUnknownLocalStorageKeys,
} from './storageKeys';
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  type AudioBlobRecord,
  type BackupEnvelopeV2,
  type BackupExportResult,
  type BackupManifestV2,
  type BackupWarning,
  type DexieDatabaseDump,
  type DexieTableDump,
  type LocalStorageKeyDump,
  type RestoreReport,
  type ValidationIssue,
  type ValidationResult,
} from '../types/backup';

type LocalStorageLike = Pick<Storage, 'getItem' | 'key' | 'length' | 'setItem' | 'removeItem'>;
type BackupEnvelopeWithoutChecksum = Omit<BackupEnvelopeV2, 'checksum'>;

function nowIso(): string {
  return new Date().toISOString();
}

function safeJsonParse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function getAllLocalStorageKeys(storage: LocalStorageLike): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key) keys.push(key);
  }
  return keys;
}

function hasLocationData(localStorageDump: LocalStorageKeyDump[]): boolean {
  const locationKeys = new Set<string>(LOCATION_DATA_KEYS);
  return localStorageDump.some((entry) => {
    if (!locationKeys.has(entry.key) || !entry.present || !entry.value) return false;
    const parsed = safeJsonParse(entry.value);
    if (Array.isArray(parsed)) return parsed.length > 0;
    if (parsed && typeof parsed === 'object') return Object.keys(parsed as Record<string, unknown>).length > 0;
    return false;
  });
}

function detectAudioBlobState(localStorageDump: LocalStorageKeyDump[]): {
  audioAnchorsCount: number;
  missingAudioBlobsCount: number;
  missingAudioBlobAnchorIds: string[];
  warnings: BackupWarning[];
} {
  const entry = localStorageDump.find((item) => item.key === 'ncs_audioAnchors');
  if (!entry?.present || !entry.value) {
    return { audioAnchorsCount: 0, missingAudioBlobsCount: 0, missingAudioBlobAnchorIds: [], warnings: [] };
  }
  const parsed = safeJsonParse(entry.value);
  if (!Array.isArray(parsed)) {
    return { audioAnchorsCount: 0, missingAudioBlobsCount: 0, missingAudioBlobAnchorIds: [], warnings: [] };
  }

  const missingAudioBlobAnchorIds: string[] = [];
  for (const anchor of parsed) {
    if (!anchor || typeof anchor !== 'object') continue;
    const record = anchor as Record<string, unknown>;
    const type = record.type;
    const id = typeof record.id === 'string' ? record.id : 'unknown';
    const voiceBlob = record.voiceBlob;
    const looksLikeMissingBlob =
      type === 'voice_affirmation' &&
      (voiceBlob === undefined ||
        voiceBlob === null ||
        (typeof voiceBlob === 'object' && !Array.isArray(voiceBlob) && Object.keys(voiceBlob as Record<string, unknown>).length === 0));

    if (looksLikeMissingBlob) missingAudioBlobAnchorIds.push(id);
  }

  const warnings: BackupWarning[] = [];
  if (missingAudioBlobAnchorIds.length > 0) {
    warnings.push({
      code: 'AUDIO_BLOBS_MISSING',
      message:
        'Некоторые аудиозаписи (voice anchors) могут не восстановиться: бинарные аудиоданные не подтверждены в backup. Метаданные будут сохранены.',
      details: { missingAudioBlobsCount: missingAudioBlobAnchorIds.length, missingAudioBlobAnchorIds },
    });
  }

  return { audioAnchorsCount: parsed.length, missingAudioBlobsCount: missingAudioBlobAnchorIds.length, missingAudioBlobAnchorIds, warnings };
}

async function dumpDexieDatabases(): Promise<DexieDatabaseDump[]> {
  const dumps: DexieDatabaseDump[] = [];
  for (const spec of DEXIE_DATABASE_SPECS) {
    if (spec.name === 'CardDeckDB') {
      const tables: DexieTableDump[] = [];
      for (const store of spec.stores) {
        const table = cardDb.table(store.name);
        const rows = await table.toArray(); // throws on read error => export fails (no partial success)
        tables.push({ name: store.name, rows, rowCount: rows.length });
      }
      dumps.push({ name: spec.name, schemaVersion: spec.schemaVersion, tables });
      continue;
    }
    dumps.push({ name: spec.name, schemaVersion: spec.schemaVersion, tables: spec.stores.map((s) => ({ name: s.name, rows: [], rowCount: 0 })) });
  }
  return dumps;
}

function buildManifest(
  localStorageDump: LocalStorageKeyDump[],
  unknownLocalStorageKeys: string[],
  dexieDatabases: DexieDatabaseDump[],
  audioBlobs: AudioBlobRecord[],
  createdAt: string,
): BackupManifestV2 {
  const audioState = detectAudioBlobState(localStorageDump);
  const includesLocationData = hasLocationData(localStorageDump);
  const warnings: BackupWarning[] = [...audioState.warnings];

  if (includesLocationData) {
    warnings.push({
      code: 'LOCATION_DATA_INCLUDED',
      message: 'Backup содержит геоданные (location records/trigger zones). Храните файл осторожно и не передавайте его автоматически.',
    });
  }
  if (unknownLocalStorageKeys.length > 0) {
    warnings.push({
      code: 'UNKNOWN_LOCALSTORAGE_KEYS_PRESENT',
      message: 'Обнаружены неизвестные localStorage keys. Они не будут удалены/перезаписаны автоматически при restore.',
      details: { unknownLocalStorageKeys },
    });
  }
  if (audioBlobs.length > 0) {
    warnings.push({ code: 'AUDIO_BLOBS_INCLUDED', message: 'Backup содержит бинарные аудиоданные.', details: { audioBlobRecordsCount: audioBlobs.length } });
  }

  return {
    createdAt,
    appName: 'ForgetMe',
    backupVersion: BACKUP_VERSION,
    schemaVersion: APP_SCHEMA_VERSION,
    localStorageKeys: localStorageDump.map((item) => item.key),
    localStorageKeysPresent: localStorageDump.filter((item) => item.present).map((item) => item.key),
    unknownLocalStorageKeys,
    dexieDatabases: dexieDatabases.map((db) => ({ name: db.name, schemaVersion: db.schemaVersion, tables: db.tables.map((t) => ({ name: t.name, rowCount: t.rowCount })) })),
    includesLocationData,
    includesAudioBlobs: audioBlobs.length > 0,
    audioAnchorsCount: audioState.audioAnchorsCount,
    missingAudioBlobsCount: audioState.missingAudioBlobsCount,
    missingAudioBlobAnchorIds: audioState.missingAudioBlobAnchorIds,
    audioBlobRecordsCount: audioBlobs.length,
    warnings,
  };
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(obj[key])}`).join(',')}}`;
}

async function sha256Hex(text: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('WebCrypto SHA-256 is not available in this environment. Backup checksum cannot be computed.');
  }
  const bytes = new TextEncoder().encode(text);
  const digest = await subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function computeBackupChecksum(envelope: BackupEnvelopeWithoutChecksum): Promise<string> {
  return sha256Hex(stableStringify(envelope));
}

export async function createBackupEnvelope(storage: LocalStorageLike = window.localStorage, options: { createdAt?: string } = {}): Promise<BackupEnvelopeV2> {
  const createdAt = options.createdAt ?? nowIso();
  const knownKeys = getKnownLocalStorageKeys();
  const existingKeys = getAllLocalStorageKeys(storage);
  const unknownLocalStorageKeys = getUnknownLocalStorageKeys(existingKeys);

  const localStorageDump: LocalStorageKeyDump[] = knownKeys.map((key) => {
    const value = storage.getItem(key);
    return { key, value, present: value !== null };
  });

  const dexieDatabases = await dumpDexieDatabases();
  const audioBlobs: AudioBlobRecord[] = []; // No confirmed recoverable Blob binaries from localStorage JSON path.
  const manifest = buildManifest(localStorageDump, unknownLocalStorageKeys, dexieDatabases, audioBlobs, createdAt);

  const withoutChecksum: BackupEnvelopeWithoutChecksum = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    createdAt,
    app: { name: 'ForgetMe', schemaVersion: APP_SCHEMA_VERSION },
    manifest,
    localStorage: localStorageDump,
    indexedDB: { databases: dexieDatabases },
    audioBlobs,
  };

  return { ...withoutChecksum, checksum: { algorithm: 'SHA-256', canonicalization: 'json-stable-stringify-v1', value: await computeBackupChecksum(withoutChecksum) } };
}

export function serializeBackup(envelope: BackupEnvelopeV2): string {
  return JSON.stringify(envelope, null, 2);
}

export function buildBackupFilename(createdAt = nowIso()): string {
  return `forgetme-backup-v2-${createdAt.replace(/[:.]/g, '-')}.json`;
}

export async function exportBackup(storage: LocalStorageLike = window.localStorage, options: { createdAt?: string } = {}): Promise<BackupExportResult> {
  const envelope = await createBackupEnvelope(storage, options);
  return { envelope, json: serializeBackup(envelope), filename: buildBackupFilename(envelope.createdAt) };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseBackupJson(json: string): { data?: unknown; errors: ValidationIssue[] } {
  try {
    return { data: JSON.parse(json), errors: [] };
  } catch (error) {
    return { errors: [{ path: '$', message: `Invalid JSON: ${error instanceof Error ? error.message : String(error)}` }] };
  }
}

export async function validateBackupEnvelope(data: unknown): Promise<ValidationResult> {
  const errors: ValidationIssue[] = [];
  const warnings: BackupWarning[] = [];
  if (!isObject(data)) return { ok: false, errors: [{ path: '$', message: 'Backup payload must be a JSON object.' }], warnings };

  if (data.format !== BACKUP_FORMAT) errors.push({ path: '$.format', message: `Expected "${BACKUP_FORMAT}".` });
  if (data.version !== BACKUP_VERSION) errors.push({ path: '$.version', message: `Unsupported backup version: ${String(data.version)}. Expected ${BACKUP_VERSION}.` });
  if (!isObject(data.app)) errors.push({ path: '$.app', message: 'Missing app metadata.' });
  else {
    if (data.app.name !== 'ForgetMe') errors.push({ path: '$.app.name', message: 'Expected app.name="ForgetMe".' });
    if (typeof data.app.schemaVersion !== 'number') errors.push({ path: '$.app.schemaVersion', message: 'Expected numeric schemaVersion.' });
  }
  if (typeof data.createdAt !== 'string') errors.push({ path: '$.createdAt', message: 'Expected ISO createdAt string.' });
  if (!isObject(data.manifest)) errors.push({ path: '$.manifest', message: 'Missing manifest.' });
  if (!Array.isArray(data.localStorage)) errors.push({ path: '$.localStorage', message: 'Expected localStorage array.' });
  if (!isObject(data.indexedDB) || !Array.isArray((data.indexedDB as Record<string, unknown>).databases)) {
    errors.push({ path: '$.indexedDB.databases', message: 'Expected indexedDB.databases array.' });
  }
  if (!Array.isArray(data.audioBlobs)) errors.push({ path: '$.audioBlobs', message: 'Expected audioBlobs array.' });
  if (!isObject(data.checksum)) errors.push({ path: '$.checksum', message: 'Missing checksum.' });

  if (Array.isArray(data.localStorage)) {
    data.localStorage.forEach((entry, index) => {
      if (!isObject(entry)) { errors.push({ path: `$.localStorage[${index}]`, message: 'Entry must be object.' }); return; }
      if (typeof entry.key !== 'string') errors.push({ path: `$.localStorage[${index}].key`, message: 'Expected string key.' });
      if (!(typeof entry.value === 'string' || entry.value === null)) errors.push({ path: `$.localStorage[${index}].value`, message: 'Expected string or null value.' });
      if (typeof entry.present !== 'boolean') errors.push({ path: `$.localStorage[${index}].present`, message: 'Expected boolean present.' });
    });
  }

  if (isObject(data.indexedDB) && Array.isArray((data.indexedDB as Record<string, unknown>).databases)) {
    ((data.indexedDB as Record<string, unknown>).databases as unknown[]).forEach((db, dbIndex) => {
      if (!isObject(db)) { errors.push({ path: `$.indexedDB.databases[${dbIndex}]`, message: 'Database dump must be object.' }); return; }
      if (typeof db.name !== 'string') errors.push({ path: `$.indexedDB.databases[${dbIndex}].name`, message: 'Expected string name.' });
      if (typeof db.schemaVersion !== 'number') errors.push({ path: `$.indexedDB.databases[${dbIndex}].schemaVersion`, message: 'Expected numeric schemaVersion.' });
      if (!Array.isArray(db.tables)) { errors.push({ path: `$.indexedDB.databases[${dbIndex}].tables`, message: 'Expected tables array.' }); return; }
      (db.tables as unknown[]).forEach((table, tableIndex) => {
        if (!isObject(table)) { errors.push({ path: `$.indexedDB.databases[${dbIndex}].tables[${tableIndex}]`, message: 'Table dump must be object.' }); return; }
        if (typeof table.name !== 'string') errors.push({ path: `$.indexedDB.databases[${dbIndex}].tables[${tableIndex}].name`, message: 'Expected string name.' });
        if (!Array.isArray(table.rows)) errors.push({ path: `$.indexedDB.databases[${dbIndex}].tables[${tableIndex}].rows`, message: 'Expected rows array.' });
        if (typeof table.rowCount !== 'number') errors.push({ path: `$.indexedDB.databases[${dbIndex}].tables[${tableIndex}].rowCount`, message: 'Expected numeric rowCount.' });
      });
    });
  }

  if (Array.isArray(data.audioBlobs)) {
    data.audioBlobs.forEach((blob, index) => {
      if (!isObject(blob)) { errors.push({ path: `$.audioBlobs[${index}]`, message: 'Audio blob record must be object.' }); return; }
      if (typeof blob.anchorId !== 'string') errors.push({ path: `$.audioBlobs[${index}].anchorId`, message: 'Expected string anchorId.' });
      if (blob.field !== 'voiceBlob') errors.push({ path: `$.audioBlobs[${index}].field`, message: 'Expected field="voiceBlob".' });
      if (typeof blob.mimeType !== 'string') errors.push({ path: `$.audioBlobs[${index}].mimeType`, message: 'Expected string mimeType.' });
      if (typeof blob.size !== 'number') errors.push({ path: `$.audioBlobs[${index}].size`, message: 'Expected numeric size.' });
      if (typeof blob.base64 !== 'string') errors.push({ path: `$.audioBlobs[${index}].base64`, message: 'Expected base64 string.' });
    });
  }

  const manifest = isObject(data.manifest) ? (data.manifest as unknown as BackupManifestV2) : undefined;
  if (manifest) {
    if (manifest.includesLocationData) warnings.push({ code: 'LOCATION_DATA_INCLUDED', message: 'Backup содержит геоданные. Обращайтесь с файлом осторожно.' });
    if (manifest.includesAudioBlobs) warnings.push({ code: 'AUDIO_BLOBS_INCLUDED', message: 'Backup содержит бинарные аудиоданные.' });
    if (!manifest.includesAudioBlobs && (manifest.missingAudioBlobsCount ?? 0) > 0) {
      warnings.push({ code: 'AUDIO_BLOBS_MISSING', message: 'Некоторые аудиозаписи могут не восстановиться (нет подтверждённых бинарных аудиоданных в backup).', details: { missingAudioBlobsCount: manifest.missingAudioBlobsCount, missingAudioBlobAnchorIds: manifest.missingAudioBlobAnchorIds } });
    }
  }

  if (errors.length === 0 && isObject(data.checksum)) {
    const checksum = data.checksum as Record<string, unknown>;
    if (checksum.algorithm !== 'SHA-256') errors.push({ path: '$.checksum.algorithm', message: 'Expected SHA-256.' });
    if (checksum.canonicalization !== 'json-stable-stringify-v1') errors.push({ path: '$.checksum.canonicalization', message: 'Expected json-stable-stringify-v1.' });
    if (typeof checksum.value !== 'string' || !/^[a-f0-9]{64}$/.test(checksum.value)) {
      errors.push({ path: '$.checksum.value', message: 'Expected 64-char lowercase hex SHA-256 value.' });
    } else {
      const { checksum: _checksum, ...rest } = data as Record<string, unknown>;
      const expected = await computeBackupChecksum(rest as BackupEnvelopeWithoutChecksum);
      if (expected !== checksum.value) errors.push({ path: '$.checksum.value', message: 'Checksum mismatch: backup payload is corrupted or modified.' });
    }
  }

  return { ok: errors.length === 0, errors, warnings, manifest };
}

async function applyLocalStorageReplace(storage: LocalStorageLike, dump: LocalStorageKeyDump[]): Promise<void> {
  const known = new Set(getKnownLocalStorageKeys());
  for (const key of getKnownLocalStorageKeys()) {
    if (!known.has(key)) continue;
    const entry = dump.find((item) => item.key === key);
    if (entry && entry.present && typeof entry.value === 'string') {
      storage.setItem(key, entry.value);
    } else {
      storage.removeItem(key);
    }
  }
  // Unknown localStorage keys are intentionally left untouched.
}

async function applyDexieReplace(envelope: BackupEnvelopeV2): Promise<void> {
  for (const dbDump of envelope.indexedDB.databases) {
    if (dbDump.name === 'CardDeckDB') {
      await cardDb.transaction('rw', cardDb.table('deckState'), cardDb.table('customCards'), async () => {
        for (const tableDump of dbDump.tables) {
          const table = cardDb.table(tableDump.name);
          await table.clear();
          if (tableDump.rows.length > 0) await table.bulkPut(tableDump.rows);
        }
      });
      continue;
    }
    // Unknown DBs are ignored (no destructive action).
  }
}

async function applyReplace(storage: LocalStorageLike, envelope: BackupEnvelopeV2): Promise<void> {
  await applyLocalStorageReplace(storage, envelope.localStorage);
  await applyDexieReplace(envelope);
}

export async function restoreBackupReplace(
  json: string,
  options: { storage?: LocalStorageLike; preApplyBackup?: BackupEnvelopeV2 } = {},
): Promise<RestoreReport & { preApplyBackup?: BackupEnvelopeV2 }> {
  const storage = options.storage ?? window.localStorage;
  const startedAt = nowIso();
  const report: RestoreReport & { preApplyBackup?: BackupEnvelopeV2 } = {
    mode: 'replace',
    startedAt,
    ok: false,
    stage: 'validate',
    localStorageKeysApplied: [],
    dexieTablesApplied: [],
    warnings: [],
    errors: [],
    rollbackAttempted: false,
  };

  const parsed = parseBackupJson(json);
  if (parsed.errors.length > 0) {
    report.errors = parsed.errors;
    report.finishedAt = nowIso();
    return report;
  }

  const validation = await validateBackupEnvelope(parsed.data);
  report.warnings.push(...validation.warnings);
  if (!validation.ok) {
    report.errors = validation.errors;
    report.finishedAt = nowIso();
    return report;
  }

  const envelope = parsed.data as BackupEnvelopeV2;
  report.stage = 'backup';

  let preApplyBackup = options.preApplyBackup;
  try {
    if (!preApplyBackup) {
      preApplyBackup = await createBackupEnvelope(storage, { createdAt: nowIso() });
    }
    report.preApplyBackup = preApplyBackup;
  } catch (error) {
    report.errors.push({ path: '$', message: `Не удалось создать резервную копию текущего состояния: ${error instanceof Error ? error.message : String(error)}` });
    report.finishedAt = nowIso();
    return report;
  }

  report.stage = 'apply';
  try {
    await applyReplace(storage, envelope);
    report.localStorageKeysApplied = getKnownLocalStorageKeys();
    report.dexieTablesApplied = envelope.indexedDB.databases.flatMap((db) => db.tables.map((t) => ({ db: db.name, table: t.name, rowCount: t.rowCount })));
    report.ok = true;
    report.stage = 'done';
    report.finishedAt = nowIso();
    return report;
  } catch (error) {
    report.errors.push({ path: '$', message: `Ошибка при восстановлении: ${error instanceof Error ? error.message : String(error)}` });
    report.rollbackAttempted = true;
    report.stage = 'rollback';
    try {
      await applyReplace(storage, preApplyBackup);
      report.rollbackSucceeded = true;
      report.errors.push({ path: '$', message: 'Импорт не завершён. Исходное состояние было восстановлено из резервной копии.' });
    } catch (rollbackError) {
      report.rollbackSucceeded = false;
      report.errors.push({ path: '$', message: `Откат не удался: ${rollbackError instanceof Error ? rollbackError.message : String(rollbackError)}. Не сообщается об успешном восстановлении.` });
    }
    report.finishedAt = nowIso();
    report.ok = false;
    return report;
  }
}

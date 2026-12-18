export const BACKUP_FORMAT = 'forgetme-backup' as const;
export const BACKUP_VERSION = 2 as const;
export const APP_SCHEMA_VERSION = 1 as const;

export type BackupMode = 'replace' | 'merge';

export type BackupWarningCode =
  | 'LOCATION_DATA_INCLUDED'
  | 'AUDIO_BLOBS_MISSING'
  | 'AUDIO_BLOBS_INCLUDED'
  | 'UNKNOWN_LOCALSTORAGE_KEYS_PRESENT'
  | 'UNKNOWN_TOP_LEVEL_FIELDS'
  | 'UNSERIALIZABLE_AUDIO_BLOB';

export interface BackupWarning {
  code: BackupWarningCode;
  message: string;
  details?: Record<string, unknown>;
}

export interface LocalStorageKeyDump {
  key: string;
  value: string | null;
  present: boolean;
}

export interface DexieTableDump {
  name: string;
  rows: unknown[];
  rowCount: number;
}

export interface DexieDatabaseDump {
  name: string;
  schemaVersion: number;
  tables: DexieTableDump[];
}

export interface AudioBlobRecord {
  anchorId: string;
  field: 'voiceBlob';
  mimeType: string;
  size: number;
  sha256?: string;
  base64: string;
}

export interface BackupManifestV2 {
  createdAt: string;
  appName: 'ForgetMe';
  backupVersion: 2;
  schemaVersion: number;
  localStorageKeys: string[];
  localStorageKeysPresent: string[];
  unknownLocalStorageKeys: string[];
  dexieDatabases: Array<{ name: string; schemaVersion: number; tables: Array<{ name: string; rowCount: number }> }>;
  includesLocationData: boolean;
  includesAudioBlobs: boolean;
  audioAnchorsCount: number;
  missingAudioBlobsCount: number;
  missingAudioBlobAnchorIds: string[];
  audioBlobRecordsCount: number;
  warnings: BackupWarning[];
}

export interface BackupEnvelopeV2 {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  createdAt: string;
  app: {
    name: 'ForgetMe';
    schemaVersion: number;
  };
  manifest: BackupManifestV2;
  localStorage: LocalStorageKeyDump[];
  indexedDB: {
    databases: DexieDatabaseDump[];
  };
  audioBlobs: AudioBlobRecord[];
  checksum: {
    algorithm: 'SHA-256';
    canonicalization: 'json-stable-stringify-v1';
    value: string;
  };
}

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  ok: boolean;
  errors: ValidationIssue[];
  warnings: BackupWarning[];
  manifest?: BackupManifestV2;
}

export interface BackupExportResult {
  envelope: BackupEnvelopeV2;
  json: string;
  filename: string;
}

export interface RestoreReport {
  mode: BackupMode;
  startedAt: string;
  finishedAt?: string;
  ok: boolean;
  stage: 'validate' | 'stage' | 'backup' | 'apply' | 'rollback' | 'done';
  localStorageKeysApplied: string[];
  dexieTablesApplied: Array<{ db: string; table: string; rowCount: number }>;
  warnings: BackupWarning[];
  errors: ValidationIssue[];
  rollbackAttempted: boolean;
  rollbackSucceeded?: boolean;
}

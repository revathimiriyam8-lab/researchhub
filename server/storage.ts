import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { BackupEntry } from '../src/types/research.js';

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const BACKUP_DIR = path.resolve(DATA_DIR, 'backups');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

const ALLOWED_EXTENSIONS = new Set([
  '.csv',
  '.txt',
  '.md',
  '.bib',
  '.ris',
  '.json',
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
]);

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export function ensureStorageDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function assertInsideDir(targetPath: string, baseDir: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(targetPath);
  if (resolvedTarget !== resolvedBase && !resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Invalid storage path outside permitted directory.');
  }
  return resolvedTarget;
}

const COLLECTION_FILES = {
  users: 'users.json',
  projects: 'projects.json',
  papers: 'papers.json',
  references: 'references.json',
  readingItems: 'reading_lists.json',
  notes: 'notes.json',
  reviews: 'reviews.json',
  questions: 'questions.json',
  methodologies: 'methodologies.json',
  experiments: 'experiments.json',
  tasks: 'tasks.json',
  datasets: 'datasets.json',
  writingSections: 'writing.json',
  settings: 'settings.json',
  activity: 'activity.json',
} as const;

export type CollectionName = keyof typeof COLLECTION_FILES;

export function getCollectionPath(name: CollectionName): string {
  ensureStorageDirs();
  return assertInsideDir(path.join(DATA_DIR, COLLECTION_FILES[name]), DATA_DIR);
}

export function readCollection<T>(name: CollectionName): T[] {
  const filePath = getCollectionPath(name);
  if (!fs.existsSync(filePath)) {
    writeJsonAtomic(filePath, []);
    return [];
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function writeCollection<T>(name: CollectionName, records: T[]): void {
  const filePath = getCollectionPath(name);
  writeJsonAtomic(filePath, records);
}

export function writeJsonAtomic(filePath: string, data: unknown): void {
  ensureStorageDirs();
  const dir = path.dirname(filePath);
  const tempPath = path.join(
    dir,
    `.${path.basename(filePath)}.${crypto.randomBytes(6).toString('hex')}.tmp`
  );
  const payload = JSON.stringify(data, null, 2);
  const fd = fs.openSync(tempPath, 'w', 0o600);
  try {
    fs.writeFileSync(fd, payload, 'utf-8');
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tempPath, filePath);
}

export function initAllCollections(): void {
  ensureStorageDirs();
  for (const name of Object.keys(COLLECTION_FILES) as CollectionName[]) {
    const filePath = getCollectionPath(name);
    if (!fs.existsSync(filePath)) {
      writeJsonAtomic(filePath, []);
    }
  }
}

export function sanitizeFilename(rawName: string): string {
  const base = path.basename(rawName || 'file.txt');
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  return cleaned || 'file.txt';
}

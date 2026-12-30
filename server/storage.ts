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

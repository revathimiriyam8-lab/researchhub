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

export function getUserUploadDir(userId: string): string {
  const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeUser) throw new Error('Invalid user identifier.');
  const dir = assertInsideDir(path.join(UPLOADS_DIR, safeUser), UPLOADS_DIR);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function saveUserFile(
  userId: string,
  originalName: string,
  buffer: Buffer
): { storedName: string; safeOriginalName: string; ext: string; size: number } {
  if (buffer.length === 0) {
    throw new Error('Uploaded file is empty.');
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('File exceeds the 8 MB local storage limit.');
  }
  const safeOriginalName = sanitizeFilename(originalName);
  const ext = path.extname(safeOriginalName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(
      `Unsupported file type (${ext || 'unknown'}). Allowed: ${Array.from(ALLOWED_EXTENSIONS).join(', ')}`
    );
  }
  const userDir = getUserUploadDir(userId);
  const storedName = `${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`;
  const target = assertInsideDir(path.join(userDir, storedName), userDir);
  const temp = assertInsideDir(path.join(userDir, `.${storedName}.tmp`), userDir);
  const fd = fs.openSync(temp, 'w', 0o600);
  try {
    fs.writeFileSync(fd, buffer);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(temp, target);
  return { storedName, safeOriginalName, ext, size: buffer.length };
}

export function resolveUserFile(userId: string, storedName: string): string {
  const safeStored = path.basename(storedName);
  if (!safeStored || safeStored !== storedName) {
    throw new Error('Invalid file reference.');
  }
  const userDir = getUserUploadDir(userId);
  const resolved = assertInsideDir(path.join(userDir, safeStored), userDir);
  if (!fs.existsSync(resolved)) {
    throw new Error('Requested file was not found.');
  }
  return resolved;
}

export function createUserBackup(userId: string, snapshot: unknown): BackupEntry {
  const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  const userBackupDir = assertInsideDir(path.join(BACKUP_DIR, safeUser), BACKUP_DIR);
  fs.mkdirSync(userBackupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const id = `backup_${stamp}_${crypto.randomBytes(3).toString('hex')}`;
  const filename = `${id}.json`;
  const target = assertInsideDir(path.join(userBackupDir, filename), userBackupDir);
  writeJsonAtomic(target, snapshot);
  const stat = fs.statSync(target);

  const all = listUserBackups(userId);
  if (all.length > 12) {
    for (const stale of all.slice(12)) {
      try {
        const stalePath = assertInsideDir(path.join(userBackupDir, stale.filename), userBackupDir);
        fs.unlinkSync(stalePath);
      } catch {
        // Ignore cleanup failure
      }
    }
  }
  return {
    id,
    filename,
    createdAt: new Date().toISOString(),
    size: stat.size,
  };
}

export function listUserBackups(userId: string): BackupEntry[] {
  const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeUser) return [];
  const userBackupDir = assertInsideDir(path.join(BACKUP_DIR, safeUser), BACKUP_DIR);
  if (!fs.existsSync(userBackupDir)) return [];
  const files = fs.readdirSync(userBackupDir).filter((f) => f.endsWith('.json'));
  const entries = files.map((filename) => {
    const filePath = assertInsideDir(path.join(userBackupDir, filename), userBackupDir);
    const stat = fs.statSync(filePath);
    return {
      id: filename.replace(/\.json$/, ''),
      filename,
      createdAt: stat.mtime.toISOString(),
      size: stat.size,
    };
  });
  return entries.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function readUserBackup(userId: string, filename: string): unknown {
  const safeName = path.basename(filename);
  if (!safeName.endsWith('.json') || safeName !== filename) {
    throw new Error('Invalid backup filename.');
  }
  const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  const userBackupDir = assertInsideDir(path.join(BACKUP_DIR, safeUser), BACKUP_DIR);
  const target = assertInsideDir(path.join(userBackupDir, safeName), userBackupDir);
  if (!fs.existsSync(target)) {
    throw new Error('Backup file not found.');
  }
  return JSON.parse(fs.readFileSync(target, 'utf-8'));
}

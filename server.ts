import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express from 'express';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import {
  clearSessionCookie,
  extractAuthenticatedUser,
  hashPassword,
  requireAuth,
  requireCsrfHeader,
  setSessionCookie,
  toPublicUser,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth.js';
import {
  createUserBackup,
  initAllCollections,
  listUserBackups,
  readCollection,
  readUserBackup,
  resolveUserFile,
  saveUserFile,
  writeCollection,
  type CollectionName,
} from './server/storage.js';
import { buildStarterTemplates } from './server/templates.js';
import {
  escapeCsvCell,
  formatCitation,
  formatRIS,
  generateCiteKey,
  parseBibTeX,
  parseCsvText,
  parseRIS,
  profileDatasetColumns,
} from './src/lib/citations.js';
import type {
  ActivityEvent,
  DatasetRecord,
  ExperimentLog,
  LiteratureReviewSection,
  MethodologyPlan,
  Paper,
  Project,
  ReadingItem,
  ReferenceRecord,
  ResearchNote,
  ResearchQuestion,
  ResearchTask,
  SearchHit,
  StoredUser,
  UserSettings,
  WorkspacePayload,
  WritingSection,
} from './src/types/research.js';

initAllCollections();

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '12mb' }));

// Security headers suitable for AI Studio iframe preview
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use('/api', requireCsrfHeader);

function uid(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function logActivity(userId: string, module: string, action: string, summary: string): void {
  const items = readCollection<ActivityEvent>('activity');
  items.unshift({
    id: uid('act'),
    userId,
    module,
    action,
    summary: summary.slice(0, 180),
    createdAt: new Date().toISOString(),
  });
  const perUser = items.filter((i) => i.userId === userId).slice(0, 40);
  const others = items.filter((i) => i.userId !== userId);
  writeCollection('activity', [...perUser, ...others]);
}

function getOrCreateSettings(userId: string): UserSettings {
  const all = readCollection<UserSettings>('settings');
  const existing = all.find((s) => s.userId === userId);
  if (existing) return existing;
  const created: UserSettings = {
    userId,
    citationStyle: 'apa',
    theme: 'light',
    compactTables: false,
    autoBackupOnExport: false,
    defaultProjectId: '',
    updatedAt: new Date().toISOString(),
  };
  all.push(created);
  writeCollection('settings', all);
  return created;
}

function buildWorkspace(userId: string): WorkspacePayload | null {
  const users = readCollection<StoredUser>('users');
  const storedUser = users.find((u) => u.id === userId);
  if (!storedUser) return null;
  const filterMine = <T extends { userId: string }>(name: CollectionName): T[] =>
    readCollection<T>(name).filter((r) => r.userId === userId);

  return {
    user: toPublicUser(storedUser),
    settings: getOrCreateSettings(userId),
    projects: filterMine<Project>('projects'),
    papers: filterMine<Paper>('papers'),
    references: filterMine<ReferenceRecord>('references'),
    readingItems: filterMine<ReadingItem>('readingItems'),
    notes: filterMine<ResearchNote>('notes'),
    reviews: filterMine<LiteratureReviewSection>('reviews'),
    questions: filterMine<ResearchQuestion>('questions'),
    methodologies: filterMine<MethodologyPlan>('methodologies'),
    experiments: filterMine<ExperimentLog>('experiments'),
    tasks: filterMine<ResearchTask>('tasks'),
    datasets: filterMine<DatasetRecord>('datasets'),
    writingSections: filterMine<WritingSection>('writingSections'),
    activity: filterMine<ActivityEvent>('activity').slice(0, 20),
    backups: listUserBackups(userId),
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', storage: 'local-json' });
});

// Auth routes
const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(100),
  email: z.string().trim().email('Enter a valid email address.').max(160),
  password: z.string().min(8, 'Use a password with at least 8 characters.').max(128),
  institution: z.string().trim().max(140).optional().default(''),
  discipline: z.string().trim().max(140).optional().default(''),
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

app.post('/api/auth/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration details.' });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  const users = readCollection<StoredUser>('users');
  if (users.some((u) => u.email.toLowerCase() === email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }
  const now = new Date().toISOString();
  const { salt, hash } = hashPassword(parsed.data.password);
  const newUser: StoredUser = {
    id: uid('usr'),
    name: parsed.data.name,
    email,
    institution: parsed.data.institution,
    discipline: parsed.data.discipline,
    bio: '',
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: now,
    updatedAt: now,
  };
  users.push(newUser);
  writeCollection('users', users);
  getOrCreateSettings(newUser.id);
  logActivity(newUser.id, 'Account', 'created', 'Created local ResearchHub workspace');

  const token = setSessionCookie(res, newUser.id);
  res.status(201).json({ token, user: toPublicUser(newUser), workspace: buildWorkspace(newUser.id) });
});

app.post('/api/auth/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid sign in details.' });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  const users = readCollection<StoredUser>('users');
  const found = users.find((u) => u.email.toLowerCase() === email);
  if (!found || !verifyPassword(parsed.data.password, found.passwordSalt, found.passwordHash)) {
    res.status(401).json({ error: 'Email or password did not match.' });
    return;
  }
  const token = setSessionCookie(res, found.id);
  res.json({ token, user: toPublicUser(found), workspace: buildWorkspace(found.id) });
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const user = extractAuthenticatedUser(req);
  if (!user) {
    res.status(200).json({ authenticated: false, user: null });
    return;
  }
  res.json({ authenticated: true, user, workspace: buildWorkspace(user.id) });
});

// Workspace overview
app.get('/api/workspace', requireAuth, (req: AuthenticatedRequest, res) => {
  const payload = buildWorkspace(req.authUser!.id);
  if (!payload) {
    res.status(404).json({ error: 'Workspace account not found.' });
    return;
  }
  res.json(payload);
});

// Profile and settings
app.put('/api/settings/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(100),
    institution: z.string().trim().max(140).optional().default(''),
    discipline: z.string().trim().max(140).optional().default(''),
    bio: z.string().trim().max(800).optional().default(''),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile fields.' });
    return;
  }
  const users = readCollection<StoredUser>('users');
  const idx = users.findIndex((u) => u.id === req.authUser!.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  users[idx] = {
    ...users[idx],
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  writeCollection('users', users);
  logActivity(req.authUser!.id, 'Settings', 'updated', 'Updated researcher profile');
  res.json({ user: toPublicUser(users[idx]) });
});

app.put('/api/settings/password', requireAuth, (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password input.' });
    return;
  }
  const users = readCollection<StoredUser>('users');
  const idx = users.findIndex((u) => u.id === req.authUser!.id);
  if (idx === -1 || !verifyPassword(parsed.data.currentPassword, users[idx].passwordSalt, users[idx].passwordHash)) {
    res.status(401).json({ error: 'Current password did not match.' });
    return;
  }
  const { salt, hash } = hashPassword(parsed.data.newPassword);
  users[idx].passwordSalt = salt;
  users[idx].passwordHash = hash;
  users[idx].updatedAt = new Date().toISOString();
  writeCollection('users', users);
  logActivity(req.authUser!.id, 'Settings', 'updated', 'Updated account password');
  res.json({ ok: true });
});

app.put('/api/settings/preferences', requireAuth, (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    citationStyle: z.enum(['apa', 'mla', 'chicago', 'ieee', 'harvard', 'bibtex']),
    theme: z.enum(['light', 'dark']),
    compactTables: z.boolean().optional(),
    autoBackupOnExport: z.boolean().optional(),
    defaultProjectId: z.string().max(80).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid preferences.' });
    return;
  }
  const all = readCollection<UserSettings>('settings');
  const idx = all.findIndex((s) => s.userId === req.authUser!.id);
  const current = getOrCreateSettings(req.authUser!.id);
  const updated: UserSettings = {
    ...current,
    ...parsed.data,
    userId: req.authUser!.id,
    updatedAt: new Date().toISOString(),
  };
  if (idx === -1) all.push(updated);
  else all[idx] = updated;
  writeCollection('settings', all);
  res.json({ settings: updated });
});

// Starter templates (strictly non-fabricated placeholders)
app.post('/api/templates/load', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUser!.id;
  const bundle = buildStarterTemplates(userId);
  const append = <T,>(name: CollectionName, additions: T[]) => {
    const existing = readCollection<T>(name);
    writeCollection(name, [...additions, ...existing]);
  };
  append('projects', bundle.projects);
  append('papers', bundle.papers);
  append('references', bundle.references);
  append('readingItems', bundle.readingItems);
  append('notes', bundle.notes);
  append('reviews', bundle.reviews);
  append('questions', bundle.questions);
  append('methodologies', bundle.methodologies);
  append('experiments', bundle.experiments);
  append('tasks', bundle.tasks);
  append('datasets', bundle.datasets);
  append('writingSections', bundle.writingSections);
  logActivity(userId, 'Workspace', 'imported', 'Loaded starter template structure');
  res.status(201).json({ workspace: buildWorkspace(userId) });
});

// User-scoped generic CRUD endpoints
function registerCrudRoutes(
  routeSlug: string,
  collection: CollectionName,
  prefix: string,
  moduleLabel: string,
  titleField: string
): void {
  app.get(`/api/${routeSlug}`, requireAuth, (req: AuthenticatedRequest, res) => {
    const records = readCollection<Record<string, unknown>>(collection).filter(
      (r) => r.userId === req.authUser!.id
    );
    res.json({ items: records });
  });

  app.post(`/api/${routeSlug}`, requireAuth, (req: AuthenticatedRequest, res) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      res.status(400).json({ error: 'Invalid record payload.' });
      return;
    }
    const now = new Date().toISOString();
    const record: Record<string, unknown> = {
      ...req.body,
      id: uid(prefix),
      userId: req.authUser!.id,
      createdAt: now,
      updatedAt: now,
    };
    const records = readCollection<Record<string, unknown>>(collection);
    records.unshift(record);
    writeCollection(collection, records);
    const label = typeof record[titleField] === 'string' && record[titleField]
      ? String(record[titleField])
      : moduleLabel;
    logActivity(req.authUser!.id, moduleLabel, 'created', `Added ${label}`);
    res.status(201).json({ item: record });
  });

  app.put(`/api/${routeSlug}/:id`, requireAuth, (req: AuthenticatedRequest, res) => {
    const id = req.params.id;
    const records = readCollection<Record<string, unknown>>(collection);
    const idx = records.findIndex((r) => r.id === id && r.userId === req.authUser!.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Record not found.' });
      return;
    }
    const existing = records[idx];
    const updated: Record<string, unknown> = {
      ...existing,
      ...req.body,
      id: existing.id,
      userId: req.authUser!.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };
    records[idx] = updated;
    writeCollection(collection, records);
    const label = typeof updated[titleField] === 'string' && updated[titleField]
      ? String(updated[titleField])
      : moduleLabel;
    logActivity(req.authUser!.id, moduleLabel, 'updated', `Updated ${label}`);
    res.json({ item: updated });
  });

  app.delete(`/api/${routeSlug}/:id`, requireAuth, (req: AuthenticatedRequest, res) => {
    const id = req.params.id;
    const records = readCollection<Record<string, unknown>>(collection);
    const idx = records.findIndex((r) => r.id === id && r.userId === req.authUser!.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Record not found.' });
      return;
    }
    const [removed] = records.splice(idx, 1);
    writeCollection(collection, records);
    const label = typeof removed[titleField] === 'string' && removed[titleField]
      ? String(removed[titleField])
      : moduleLabel;
    logActivity(req.authUser!.id, moduleLabel, 'deleted', `Removed ${label}`);
    res.json({ ok: true, id });
  });
}

registerCrudRoutes('projects', 'projects', 'proj', 'Projects', 'title');
registerCrudRoutes('papers', 'papers', 'pap', 'Library', 'title');
registerCrudRoutes('references', 'references', 'ref', 'References', 'title');
registerCrudRoutes('reading', 'readingItems', 'read', 'Reading', 'listName');
registerCrudRoutes('notes', 'notes', 'note', 'Notes', 'title');
registerCrudRoutes('reviews', 'reviews', 'rev', 'Literature Review', 'title');
registerCrudRoutes('questions', 'questions', 'rq', 'Questions', 'statement');
registerCrudRoutes('methodologies', 'methodologies', 'meth', 'Methodology', 'title');
registerCrudRoutes('experiments', 'experiments', 'exp', 'Experiments', 'title');
registerCrudRoutes('tasks', 'tasks', 'task', 'Tasks', 'title');
registerCrudRoutes('writing', 'writingSections', 'wrt', 'Writing', 'sectionTitle');

// Local BibTeX / RIS import
app.post('/api/import/references', requireAuth, (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    format: z.enum(['bibtex', 'ris']),
    content: z.string().min(4, 'Paste BibTeX or RIS text to import.').max(2_000_000),
    projectId: z.string().optional().default(''),
    alsoAddToLibrary: z.boolean().optional().default(true),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid import input.' });
    return;
  }
  const items =
    parsed.data.format === 'bibtex'
      ? parseBibTeX(parsed.data.content)
      : parseRIS(parsed.data.content);

  if (items.length === 0) {
    res.status(400).json({
      error: `No valid ${parsed.data.format.toUpperCase()} entries were detected. Check the syntax and try again.`,
    });
    return;
  }

  const now = new Date().toISOString();
  const userId = req.authUser!.id;
  const allPapers = readCollection<Paper>('papers');
  const allRefs = readCollection<ReferenceRecord>('references');
  const createdRefs: ReferenceRecord[] = [];
  const createdPapers: Paper[] = [];

  for (const item of items) {
    let paperId = '';
    if (parsed.data.alsoAddToLibrary) {
      const paper: Paper = {
        id: uid('pap'),
        userId,
        projectId: parsed.data.projectId,
        title: item.title,
        authors: item.authors,
        year: item.year,
        publicationDate: item.year ? `${item.year}-01-01` : '',
        venue: item.venue,
        doi: item.doi,
        url: item.url,
        abstract: item.abstract || '',
        keywords: item.tags,
        verificationNote: `Imported locally from ${parsed.data.format.toUpperCase()}. Not externally verified.`,
        createdAt: now,
        updatedAt: now,
      };
      allPapers.unshift(paper);
      createdPapers.push(paper);
      paperId = paper.id;
    }

    const ref: ReferenceRecord = {
      id: uid('ref'),
      userId,
      projectId: parsed.data.projectId,
      paperId,
      entryType: item.entryType,
      citeKey: item.citeKey || generateCiteKey(item.authors, item.year, item.title),
      title: item.title,
      authors: item.authors,
      year: item.year,
      venue: item.venue,
      volume: item.volume,
      issue: item.issue,
      pages: item.pages,
      publisher: item.publisher,
      doi: item.doi,
      url: item.url,
      tags: item.tags,
      notes: item.notes,
      createdAt: now,
      updatedAt: now,
    };
    allRefs.unshift(ref);
    createdRefs.push(ref);
  }

  if (createdPapers.length > 0) writeCollection('papers', allPapers);
  writeCollection('references', allRefs);
  logActivity(
    userId,
    'References',
    'imported',
    `Imported ${createdRefs.length} ${parsed.data.format.toUpperCase()} record(s) locally`
  );
  res.status(201).json({
    importedCount: createdRefs.length,
    references: createdRefs,
    papers: createdPapers,
  });
});

// CSV Dataset upload & profiling
app.post('/api/datasets/upload', requireAuth, (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(1, 'Provide a dataset name.').max(140),
    description: z.string().trim().max(600).optional().default(''),
    projectId: z.string().optional().default(''),
    fileName: z.string().trim().min(1).max(120),
    csvContent: z.string().min(3, 'CSV file appears empty.').max(6_000_000),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid CSV upload.' });
    return;
  }
  const safeFile = parsed.data.fileName.toLowerCase().endsWith('.csv')
    ? parsed.data.fileName
    : `${parsed.data.fileName}.csv`;

  const csvParsed = parseCsvText(parsed.data.csvContent);
  if (csvParsed.columns.length === 0 || csvParsed.rows.length === 0) {
    res.status(400).json({ error: 'Could not read headers and rows from this CSV file.' });
    return;
  }

  let saved;
  try {
    saved = saveUserFile(
      req.authUser!.id,
      safeFile,
      Buffer.from(parsed.data.csvContent, 'utf-8')
    );
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'File save failed.' });
    return;
  }

  const now = new Date().toISOString();
  const dataset: DatasetRecord = {
    id: uid('data'),
    userId: req.authUser!.id,
    projectId: parsed.data.projectId,
    name: parsed.data.name,
    description: parsed.data.description,
    originalFileName: saved.safeOriginalName,
    storedName: saved.storedName,
    rowCount: csvParsed.rows.length,
    columns: csvParsed.columns,
    stats: profileDatasetColumns(csvParsed.columns, csvParsed.rows),
    previewRows: csvParsed.rows.slice(0, 250),
    createdAt: now,
    updatedAt: now,
  };
  const all = readCollection<DatasetRecord>('datasets');
  all.unshift(dataset);
  writeCollection('datasets', all);
  logActivity(req.authUser!.id, 'Data Workspace', 'uploaded', `Uploaded CSV dataset ${dataset.name}`);
  res.status(201).json({ item: dataset });
});

app.delete('/api/datasets/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const all = readCollection<DatasetRecord>('datasets');
  const idx = all.findIndex((d) => d.id === req.params.id && d.userId === req.authUser!.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Dataset not found.' });
    return;
  }
  const [removed] = all.splice(idx, 1);
  writeCollection('datasets', all);
  try {
    const filePath = resolveUserFile(req.authUser!.id, removed.storedName);
    fs.unlinkSync(filePath);
  } catch {
    // file may already be gone
  }
  logActivity(req.authUser!.id, 'Data Workspace', 'deleted', `Removed dataset ${removed.name}`);
  res.json({ ok: true });
});

// Safe attachment upload for experiments
app.post('/api/experiments/:id/attachments', requireAuth, (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    fileName: z.string().trim().min(1).max(120),
    mimeType: z.string().trim().max(120).optional().default('application/octet-stream'),
    contentBase64: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid attachment payload.' });
    return;
  }
  const all = readCollection<ExperimentLog>('experiments');
  const idx = all.findIndex((e) => e.id === req.params.id && e.userId === req.authUser!.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Experiment log not found.' });
    return;
  }
  try {
    const buffer = Buffer.from(parsed.data.contentBase64, 'base64');
    const saved = saveUserFile(req.authUser!.id, parsed.data.fileName, buffer);
    const meta = {
      id: uid('att'),
      originalName: saved.safeOriginalName,
      storedName: saved.storedName,
      mimeType: parsed.data.mimeType,
      size: saved.size,
      uploadedAt: new Date().toISOString(),
    };
    all[idx].attachments = [...(all[idx].attachments || []), meta];
    all[idx].updatedAt = new Date().toISOString();
    writeCollection('experiments', all);
    logActivity(req.authUser!.id, 'Experiments', 'attached', `Attached ${saved.safeOriginalName}`);
    res.status(201).json({ item: all[idx], attachment: meta });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Attachment upload failed.' });
  }
});

app.get('/api/files/:storedName', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const filePath = resolveUserFile(req.authUser!.id, req.params.storedName);
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(filePath)}"`);
    res.sendFile(filePath);
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'File not found.' });
  }
});

// Full-text search across titles, notes, abstracts, references, questions, experiments, writing
app.get('/api/search', requireAuth, (req: AuthenticatedRequest, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) {
    res.json({ results: [] });
    return;
  }
  const userId = req.authUser!.id;
  const results: SearchHit[] = [];
  const makeSnippet = (text: string) => {
    const clean = (text || '').replace(/\s+/g, ' ').trim();
    const pos = clean.toLowerCase().indexOf(q);
    if (pos === -1) return clean.slice(0, 120);
    const start = Math.max(0, pos - 36);
    return (start > 0 ? '...' : '') + clean.slice(start, start + 140);
  };

  for (const p of readCollection<Project>('projects').filter((i) => i.userId === userId)) {
    const blob = `${p.title} ${p.topic} ${p.description} ${p.tags.join(' ')}`.toLowerCase();
    if (blob.includes(q)) {
      results.push({ id: p.id, module: 'projects', title: p.title, snippet: makeSnippet(p.description), meta: `Project · ${p.status}` });
    }
  }
  for (const p of readCollection<Paper>('papers').filter((i) => i.userId === userId)) {
    const blob = `${p.title} ${p.authors.join(' ')} ${p.abstract} ${p.venue} ${p.keywords.join(' ')}`.toLowerCase();
    if (blob.includes(q)) {
      results.push({ id: p.id, module: 'library', title: p.title, snippet: makeSnippet(p.abstract || p.venue), meta: `Library · ${p.year || 'n.d.'}` });
    }
  }
  for (const r of readCollection<ReferenceRecord>('references').filter((i) => i.userId === userId)) {
    const blob = `${r.title} ${r.authors.join(' ')} ${r.citeKey} ${r.doi} ${r.notes}`.toLowerCase();
    if (blob.includes(q)) {
      results.push({ id: r.id, module: 'references', title: r.title, snippet: makeSnippet(r.notes || r.venue), meta: `Reference · ${r.citeKey}` });
    }
  }
  for (const n of readCollection<ResearchNote>('notes').filter((i) => i.userId === userId)) {
    const blob = `${n.title} ${n.folder} ${n.content} ${n.tags.join(' ')}`.toLowerCase();
    if (blob.includes(q)) {
      results.push({ id: n.id, module: 'notes', title: n.title, snippet: makeSnippet(n.content), meta: `Note · ${n.folder}` });
    }
  }
  for (const rq of readCollection<ResearchQuestion>('questions').filter((i) => i.userId === userId)) {
    const blob = `${rq.statement} ${rq.rationale}`.toLowerCase();
    if (blob.includes(q)) {
      results.push({ id: rq.id, module: 'questions', title: rq.statement.slice(0, 72), snippet: makeSnippet(rq.rationale), meta: `Question · ${rq.kind}` });
    }
  }
  for (const e of readCollection<ExperimentLog>('experiments').filter((i) => i.userId === userId)) {
    const blob = `${e.title} ${e.procedure} ${e.observations} ${e.results}`.toLowerCase();
    if (blob.includes(q)) {
      results.push({ id: e.id, module: 'experiments', title: e.title, snippet: makeSnippet(e.observations || e.results), meta: `Experiment · ${e.date}` });
    }
  }
  for (const w of readCollection<WritingSection>('writingSections').filter((i) => i.userId === userId)) {
    const blob = `${w.documentTitle} ${w.sectionTitle} ${w.outline} ${w.content}`.toLowerCase();
    if (blob.includes(q)) {
      results.push({ id: w.id, module: 'writing', title: `${w.documentTitle}: ${w.sectionTitle}`, snippet: makeSnippet(w.content || w.outline), meta: `Writing · ${w.status}` });
    }
  }

  res.json({ results: results.slice(0, 40) });
});

// Backups
app.get('/api/backups', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ backups: listUserBackups(req.authUser!.id) });
});

app.post('/api/backups', requireAuth, (req: AuthenticatedRequest, res) => {
  const payload = buildWorkspace(req.authUser!.id);
  const entry = createUserBackup(req.authUser!.id, {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    workspace: payload,
  });
  logActivity(req.authUser!.id, 'Backups', 'created', `Created snapshot ${entry.id}`);
  res.status(201).json({ backup: entry, backups: listUserBackups(req.authUser!.id) });
});

app.get('/api/backups/:filename', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const data = readUserBackup(req.authUser!.id, req.params.filename);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(req.params.filename)}"`);
    res.send(JSON.stringify(data, null, 2));
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Backup not found.' });
  }
});

// Exports
app.get('/api/export/json', requireAuth, (req: AuthenticatedRequest, res) => {
  const payload = buildWorkspace(req.authUser!.id);
  const settings = getOrCreateSettings(req.authUser!.id);
  if (settings.autoBackupOnExport) {
    createUserBackup(req.authUser!.id, payload);
  }
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="researchhub_export.json"');
  res.send(JSON.stringify(payload, null, 2));
});

app.get('/api/export/bibtex', requireAuth, (req: AuthenticatedRequest, res) => {
  const refs = readCollection<ReferenceRecord>('references').filter(
    (r) => r.userId === req.authUser!.id
  );
  const output = refs.map((r) => formatCitation(r, 'bibtex')).join('\n\n');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="researchhub_references.bib"');
  res.send(output || '% No reference records saved yet.\n');
});

app.get('/api/export/ris', requireAuth, (req: AuthenticatedRequest, res) => {
  const refs = readCollection<ReferenceRecord>('references').filter(
    (r) => r.userId === req.authUser!.id
  );
  const output = refs.map((r) => formatRIS(r)).join('\n\n');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="researchhub_references.ris"');
  res.send(output || '');
});

app.get('/api/export/csv/:kind', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUser!.id;
  const kind = req.params.kind;
  let headers: string[] = [];
  let rows: unknown[][] = [];

  if (kind === 'projects') {
    headers = ['Title', 'Topic', 'Status', 'Deadline', 'Tags', 'Description'];
    rows = readCollection<Project>('projects')
      .filter((r) => r.userId === userId)
      .map((p) => [p.title, p.topic, p.status, p.deadline, p.tags.join('; '), p.description]);
  } else if (kind === 'papers') {
    headers = ['Title', 'Authors', 'Year', 'Venue', 'DOI', 'Keywords', 'Abstract'];
    rows = readCollection<Paper>('papers')
      .filter((r) => r.userId === userId)
      .map((p) => [p.title, p.authors.join('; '), p.year, p.venue, p.doi, p.keywords.join('; '), p.abstract]);
  } else if (kind === 'references') {
    headers = ['CiteKey', 'Type', 'Title', 'Authors', 'Year', 'Venue', 'Volume', 'Issue', 'Pages', 'DOI'];
    rows = readCollection<ReferenceRecord>('references')
      .filter((r) => r.userId === userId)
      .map((r) => [r.citeKey, r.entryType, r.title, r.authors.join('; '), r.year, r.venue, r.volume, r.issue, r.pages, r.doi]);
  } else if (kind === 'notes') {
    headers = ['Title', 'Folder', 'Tags', 'Content', 'UpdatedAt'];
    rows = readCollection<ResearchNote>('notes')
      .filter((r) => r.userId === userId)
      .map((n) => [n.title, n.folder, n.tags.join('; '), n.content, n.updatedAt]);
  } else if (kind === 'tasks') {
    headers = ['Title', 'Status', 'Priority', 'StartDate', 'DueDate', 'Milestone', 'Description'];
    rows = readCollection<ResearchTask>('tasks')
      .filter((r) => r.userId === userId)
      .map((t) => [t.title, t.status, t.priority, t.startDate, t.dueDate, t.milestone ? 'Yes' : 'No', t.description]);
  } else if (kind === 'experiments') {
    headers = ['Title', 'Date', 'Status', 'Procedure', 'Observations', 'Results'];
    rows = readCollection<ExperimentLog>('experiments')
      .filter((r) => r.userId === userId)
      .map((e) => [e.title, e.date, e.status, e.procedure, e.observations, e.results]);
  } else {
    res.status(400).json({ error: 'Unsupported CSV export type.' });
    return;
  }

  const csvLines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    csvLines.push(r.map(escapeCsvCell).join(','));
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="researchhub_${kind}.csv"`);
  res.send(csvLines.join('\n'));
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ResearchHub server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ResearchHub server:', err);
  process.exit(1);
});

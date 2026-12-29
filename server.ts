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

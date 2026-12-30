import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CaretDown,
  ChartBar,
  Database,
  FileText,
  Flask,
  FolderOpen,
  List,
  MagnifyingGlass,
  Moon,
  NotePencil,
  Quotes,
  Sun,
  X,
} from '@phosphor-icons/react';
import { BrandMark, Button, HairlineDivider, MetaRow, RevealSection, Surface, TaglineReveal } from './ui';
import type { ThemeMode } from '../types/research';

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenLegal: (doc: 'privacy' | 'terms') => void;
}

const PREVIEW_TABS = [
  {
    id: 'overview',
    label: 'Dashboard',
    heading: 'Active inquiry overview',
    meta: ['Local JSON archive', 'Offline ready', 'No external calls'],
    rows: [
      { title: 'Projects and objectives', detail: 'Track status, topics, milestones, and linked sources' },
      { title: 'Reading queue progress', detail: 'Log summaries, key takeaways, and section annotations' },
      { title: 'Recent research activity', detail: 'Chronological record across notes, logs, and drafts' },
    ],
  },
  {
    id: 'references',
    label: 'References',
    heading: 'Citation formatting and duplicate checks',
    meta: ['APA, MLA, Chicago, IEEE, Harvard', 'BibTeX and RIS import'],
    rows: [
      { title: 'Local BibTeX and RIS parsing', detail: 'Import reference files cleanly inside your browser and server' },
      { title: 'Duplicate detection', detail: 'Flags matching DOI values or normalized titles locally' },
      { title: 'Honest source status', detail: 'Never claims external DOI verification without a network check' },
    ],
  },
  {
    id: 'data',
    label: 'Data workspace',
    heading: 'CSV profiling and local charting',
    meta: ['Numeric summary statistics', 'Bar, line, and scatter views'],
    rows: [
      { title: 'Column inspection', detail: 'Calculates count, missing values, unique count, mean, median, and range' },
      { title: 'Confined file storage', detail: 'Uploads stay inside your personal workspace folder with type checks' },
      { title: 'Printable summaries', detail: 'Export clean reports, bibliographies, and CSV tables anytime' },
    ],
  },
];

const FAQS = [
  {
    q: 'Does ResearchHub require an internet connection or external API keys?',
    a: 'No. Every module runs locally using structured JSON files, local parsing for BibTeX and RIS records, and local CSV charting. No AI services, cloud databases, or paid keys are required.',
  },
  {
    q: 'Does ResearchHub verify DOIs or check papers against external databases?',
    a: 'No. Because the workspace operates offline, it never claims to verify a paper or DOI against an external service. Each source record stays clearly labeled as locally entered or imported.',
  },
  {
    q: 'Which citation formats and import standards are supported?',
    a: 'You can import BibTeX and RIS records locally and format bibliographies in APA, MLA, Chicago, IEEE, Harvard, and BibTeX. Exports include CSV, JSON, BibTeX, RIS, and printable summaries.',
  },
  {

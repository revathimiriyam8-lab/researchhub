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
    q: 'How are uploaded CSV files and experiment attachments stored?',
    a: 'Files are saved inside a user specific local directory with safe filename handling, allowed extension checks, and an 8 MB size limit. Downloads remain restricted to the owning account.',
  },
  {
    q: 'How are my research records protected from accidental loss?',
    a: 'Every collection writes to a temporary file first, flushes to disk, and swaps atomically into place. You can also create and download dated JSON backup snapshots from Settings or Export Center.',
  },
  {
    q: 'Can I manage multiple projects and connect notes back to papers?',
    a: 'Yes. Projects organize papers, references, reading lists, notes, literature review themes, research questions, methodology plans, experiment logs, tasks, datasets, and manuscript drafts with cross links.',
  },
  {
    q: 'Are accounts password protected?',
    a: 'Yes. Passwords are salted and hashed on the server using scrypt, sessions use signed cookies and protected routes, and state changing requests pass origin verification.',
  },
  {
    q: 'What happens if I want to move my work to another tool?',
    a: 'Open the Export Center to download your complete workspace as readable JSON, export tables as CSV, or generate standard BibTeX and RIS reference files with zero lock in.',
  },
];

const MODULE_GROUPS = [
  {
    number: '01',
    title: 'Organize inquiry and literature',
    items: [
      { icon: FolderOpen, name: 'Research projects', desc: 'Objectives, topics, deadlines, and status tracking.' },
      { icon: BookOpen, name: 'Literature library', desc: 'Titles, authors, publication dates, abstracts, and keywords.' },
      { icon: Quotes, name: 'Reference manager', desc: 'Manual entries, BibTeX and RIS import, duplicate checks.' },
      { icon: FileText, name: 'Reading workspace', desc: 'Reading queues, progress tracking, summaries, and annotations.' },
    ],
  },
  {
    number: '02',
    title: 'Synthesize knowledge and methods',
    items: [
      { icon: NotePencil, name: 'Research notes', desc: 'Folders, tags, backlinks, and links to source records.' },
      { icon: MagnifyingGlass, name: 'Literature review', desc: 'Group papers by theme and compare findings side by side.' },
      { icon: Flask, name: 'Questions and methodology', desc: 'Hypotheses, assumptions, variables, procedures, and logs.' },
      { icon: Database, name: 'Data and writing', desc: 'CSV statistics, local charts, manuscript outlines, and exports.' },
    ],
  },
];

export function LandingPage({
  theme,
  onToggleTheme,
  onOpenAuth,
  onOpenLegal,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePreview, setActivePreview] = useState('overview');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const currentPreview =
    PREVIEW_TABS.find((t) => t.id === activePreview) || PREVIEW_TABS[0];

  const navLinks = [
    { href: '#benefits', label: 'Benefits' },
    { href: '#workflow', label: 'Workflow' },
    { href: '#modules', label: 'Modules' },
    { href: '#faq', label: 'FAQ' },
  ];

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-[var(--surface-primary)] focus:text-[var(--text-primary)] focus:px-4 focus:py-2 focus:rounded-lg focus:border focus:border-[var(--border-primary)]"
      >
        Skip to content
      </a>

      {/* Compact floating translucent top bar */}
      <div className="fixed top-4 left-0 right-0 z-40 px-4 flex justify-center pointer-events-none no-print">
        <header className="pointer-events-auto flex items-center gap-6 md:gap-8 px-4 py-2 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-nav)] backdrop-blur-md">
          <a
            href="#top"
            className="inline-flex items-center gap-2 title-4 text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <BrandMark size={24} />
            <span>ResearchHub</span>
          </a>

          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="title-4 text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline-offset-4 hover:underline motion-surface whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-primary-hover)] hover:text-[var(--text-primary)] motion-surface cursor-pointer"
            >
              {theme === 'dark' ? <Sun size={18} weight="regular" /> : <Moon size={18} weight="regular" />}
            </button>
            <Button variant="primary" size="sm" onClick={() => onOpenAuth('register')}>
              Open workspace
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-lg text-[var(--text-primary)] hover:bg-[var(--surface-primary-hover)] motion-surface cursor-pointer"
          >
            {mobileMenuOpen ? <X size={20} weight="regular" /> : <List size={20} weight="regular" />}
          </button>
        </header>
      </div>

      {/* Full height mobile drawer */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-30 md:hidden bg-[var(--surface-nav)] backdrop-blur-xl flex flex-col justify-center px-8 gap-6"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          {navLinks.map((link, idx) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="heading-4 text-[var(--text-primary)] motion-layout"
              style={{
                transitionDelay: `${Math.min(idx * 60, 240)}ms`,
              }}
            >
              {link.label}
            </a>
          ))}
          <HairlineDivider />
          <div className="flex flex-col gap-3">
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth('register');
              }}
            >
              Open workspace
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth('login');
              }}
            >
              Sign in
            </Button>
            <Button
              variant="tertiary"
              size="sm"
              onClick={onToggleTheme}
            >
              {theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            </Button>
          </div>
        </div>
      ) : null}

      <main id="main-content">
        {/* Hero Section */}
        <section id="top" className="max-w-6xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-24">
          <div className="max-w-[680px]">
            <h1 className="heading-1 hero-gradient-text">
              Organize every study
              <br />
              keep your work local
            </h1>
            <p className="body-3 text-[var(--text-secondary)] mt-6 max-w-[620px]">
              ResearchHub brings projects, papers, citations, notes, literature reviews, experiment logs, CSV analysis, and manuscript drafts into one quiet academic workspace stored in local JSON files.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button variant="primary" size="md" onClick={() => onOpenAuth('register')}>
                <span>Start your workspace</span>
                <ArrowRight size={16} weight="regular" />
              </Button>
            </div>
            <div className="mt-6">
              <MetaRow
                items={[
                  'Tagline: Organize Knowledge. Advance Discovery.',
                  'Zero API keys',
                  'BibTeX and RIS support',
                  'Offline JSON storage',
                ]}
              />
            </div>
          </div>

          {/* Interactive Workspace Preview */}
          <div className="mt-16 bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Workspace preview modules">
                {PREVIEW_TABS.map((tab) => {
                  const active = tab.id === activePreview;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActivePreview(tab.id)}
                      className={`button-sm px-3 py-2 rounded-lg motion-surface cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[var(--action-primary)] text-[#faf8f4]'
                          : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              <span className="caption-4 text-[var(--text-tertiary)]">
                Interactive structural preview
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                <div>
                  <h2 className="heading-5 text-[var(--text-primary)]">
                    {currentPreview.heading}
                  </h2>
                  <div className="mt-2">
                    <MetaRow items={currentPreview.meta} />
                  </div>
                  <p className="body-6 text-[var(--text-secondary)] mt-4">
                    Switch tabs above to inspect how ResearchHub links bibliographic records, analysis notes, and CSV tables inside a single editorial interface without fabricating citations.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="secondary" size="sm" onClick={() => onOpenAuth('login')}>
                    Sign in to existing archive
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-[var(--border-subtle)] bg-[var(--surface-secondary)] rounded-lg border border-[var(--border-subtle)]">
                {currentPreview.rows.map((row) => (
                  <div key={row.title} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <span className="title-4 text-[var(--text-primary)]">{row.title}</span>
                    <span className="caption-2 text-[var(--text-secondary)] sm:text-right max-w-xs">
                      {row.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Problem to solution */}
        <RevealSection className="max-w-6xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <h2 className="heading-3 text-[var(--text-primary)]">
                Research breaks down when files live in six tools
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <p className="body-3 text-[var(--text-secondary)]">
                Pdf folders, browser tabs, scattered spreadsheets, and loose reference lists slow every synthesis chapter. When methods and citations live apart from drafts, checking claims takes longer than reading the papers themselves.
              </p>
              <p className="body-3 text-[var(--text-secondary)]">
                ResearchHub keeps all fifteen stages of an investigation connected inside one calm workspace backed by transparent JSON files that stay readable years later.
              </p>
            </div>
          </div>
        </RevealSection>

        {/* Benefits — asymmetric bento layout */}
        <RevealSection id="benefits" className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="heading-3 text-[var(--text-primary)] max-w-[680px]">
            Built for careful academic work
          </h2>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-6">
            <Surface className="md:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-6">
              <div>
                <span className="caption-3 text-[var(--text-accent)]">01</span>
                <h3 className="heading-5 text-[var(--text-primary)] mt-2">
                  Cross link sources, notes, and drafts
                </h3>
                <p className="body-3 text-[var(--text-secondary)] mt-3 max-w-lg">
                  Attach notes directly to papers, map papers into thematic literature review matrices, and keep manuscript sections tied to the reference records behind every claim.
                </p>
              </div>
              <MetaRow items={['Backlinks', 'Review comparison', 'Full text search']} />
            </Surface>

            <Surface className="md:col-span-5 p-6 md:p-8 flex flex-col justify-between gap-6">
              <div>
                <span className="caption-3 text-[var(--text-accent)]">02</span>
                <h3 className="heading-5 text-[var(--text-primary)] mt-2">
                  Honest local citation tooling
                </h3>
                <p className="body-6 text-[var(--text-secondary)] mt-3">
                  Import BibTeX and RIS files, flag duplicate titles or DOIs locally, and format bibliographies across six academic styles without pretending an offline tool verified external metadata.
                </p>
              </div>
              <MetaRow items={['APA', 'MLA', 'Chicago', 'IEEE', 'Harvard']} />
            </Surface>

            <Surface className="md:col-span-5 p-6 md:p-8 flex flex-col justify-between gap-6">
              <div>
                <span className="caption-3 text-[var(--text-accent)]">03</span>
                <h3 className="heading-5 text-[var(--text-primary)] mt-2">
                  Inspect CSV data right next to logs
                </h3>
                <p className="body-6 text-[var(--text-secondary)] mt-3">
                  Upload local CSV files to review column types, missing counts, medians, ranges, standard deviations, and interactive bar, line, or scatter plots beside your experiment logbook.
                </p>
              </div>
              <ChartBar size={22} weight="regular" className="text-[var(--text-brand)]" />
            </Surface>

            <Surface className="md:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-6">
              <div>
                <span className="caption-3 text-[var(--text-accent)]">04</span>
                <h3 className="heading-5 text-[var(--text-primary)] mt-2">
                  Atomic JSON files you truly own
                </h3>
                <p className="body-3 text-[var(--text-secondary)] mt-3 max-w-lg">
                  Every save writes safely to disk and renames atomically to prevent partial files. Export complete JSON archives, CSV sheets, BibTeX files, RIS records, and printable reports whenever needed.
                </p>
              </div>
              <MetaRow items={['Atomic writes', 'Rotating backups', 'No vendor lock in']} />
            </Surface>
          </div>
        </RevealSection>

        {/* Mandatory Tagline Reveal Section */}
        <section className="max-w-6xl mx-auto px-6 py-24 md:py-32">
          <TaglineReveal text="Quiet structure for every paper note dataset and finding so your attention stays on discovery" />
        </section>

        {/* How it works — 3 steps */}
        <RevealSection id="workflow" className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="heading-3 text-[var(--text-primary)]">
            How a study moves through ResearchHub
          </h2>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t border-[var(--border-primary)] pt-6">
              <span className="caption-3 text-[var(--text-accent)]">Step 01</span>
              <h3 className="title-1 text-[var(--text-primary)] mt-2">Frame the project</h3>
              <p className="body-6 text-[var(--text-secondary)] mt-2">
                Create a project with objectives, deadlines, research questions, hypotheses, and methodology variables before collecting records.
              </p>
            </div>
            <div className="border-t border-[var(--border-primary)] pt-6">
              <span className="caption-3 text-[var(--text-accent)]">Step 02</span>
              <h3 className="title-1 text-[var(--text-primary)] mt-2">Gather and examine evidence</h3>
              <p className="body-6 text-[var(--text-secondary)] mt-2">
                Add papers manually or import BibTeX and RIS files, annotate reading items, write linked notes, log trials, and profile CSV datasets locally.
              </p>
            </div>
            <div className="border-t border-[var(--border-primary)] pt-6">
              <span className="caption-3 text-[var(--text-accent)]">Step 03</span>
              <h3 className="title-1 text-[var(--text-primary)] mt-2">Synthesize and export</h3>
              <p className="body-6 text-[var(--text-secondary)] mt-2">
                Organize thematic review tables, draft manuscript sections with target word counts, and print or export formatted bibliographies and project reports.
              </p>
            </div>
          </div>
        </RevealSection>

        {/* All Modules Overview */}
        <RevealSection id="modules" className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="heading-3 text-[var(--text-primary)]">
            Fifteen connected modules
          </h2>
          <div className="mt-10 space-y-12">
            {MODULE_GROUPS.map((group) => (
              <div key={group.number}>
                <h3 className="title-2 text-[var(--text-primary)] mb-6">
                  {group.number}. {group.title}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Surface key={item.name} className="p-6 flex flex-col gap-3">
                        <Icon size={22} weight="regular" className="text-[var(--text-brand)]" />
                        <h4 className="title-3 text-[var(--text-primary)]">{item.name}</h4>
                        <p className="body-6 text-[var(--text-secondary)]">{item.desc}</p>
                      </Surface>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </RevealSection>

        {/* Honest Design Commitments (replaces fabricated testimonials) */}
        <RevealSection className="max-w-6xl mx-auto px-6 py-20">
          <Surface className="p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5">
                <h2 className="heading-4 text-[var(--text-primary)]">
                  Integrity guarantees you can inspect
                </h2>
                <p className="body-6 text-[var(--text-secondary)] mt-3">
                  Rather than inventing quotes or citation counts, here are the verifiable rules this workspace follows.
                </p>
              </div>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h3 className="title-3 text-[var(--text-primary)]">No fabricated citations</h3>
                  <p className="body-6 text-[var(--text-secondary)] mt-1">
                    New workspaces start empty. Optional starter templates are clearly marked as placeholders.
                  </p>
                </div>
                <div>
                  <h3 className="title-3 text-[var(--text-primary)]">No hidden outbound calls</h3>
                  <p className="body-6 text-[var(--text-secondary)] mt-1">
                    Parsing, search, duplicate checks, statistics, and charts execute locally.
                  </p>
                </div>
                <div>
                  <h3 className="title-3 text-[var(--text-primary)]">Safe local uploads</h3>
                  <p className="body-6 text-[var(--text-secondary)] mt-1">
                    Files pass type validation, size limits, filename sanitization, and directory boundary checks.
                  </p>
                </div>
                <div>
                  <h3 className="title-3 text-[var(--text-primary)]">Readable data format</h3>
                  <p className="body-6 text-[var(--text-secondary)] mt-1">
                    All collections persist as plain indented JSON with atomic writes and snapshot backups.
                  </p>
                </div>
              </div>
            </div>
          </Surface>
        </RevealSection>

        {/* FAQ */}
        <RevealSection id="faq" className="max-w-4xl mx-auto px-6 py-20">
          <h2 className="heading-3 text-[var(--text-primary)]">Frequently asked questions</h2>
          <div className="mt-8 border-t border-[var(--border-primary)] divide-y divide-[var(--border-primary)]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:opacity-85 motion-surface"
                  >
                    <span className="title-2 text-[var(--text-primary)]">{item.q}</span>
                    <CaretDown
                      size={18}
                      weight="regular"
                      className={`shrink-0 text-[var(--text-secondary)] motion-surface ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <div className="pb-5 pr-8 body-6 text-[var(--text-secondary)]">
                      {item.a}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </RevealSection>

        {/* Final CTA */}
        <RevealSection className="max-w-6xl mx-auto px-6 py-20">
          <Surface className="p-8 md:p-16 text-center flex flex-col items-center gap-4">
            <h2 className="heading-2 text-[var(--text-primary)] max-w-[680px]">
              Begin your next study in a calmer space
            </h2>
            <p className="body-3 text-[var(--text-secondary)] max-w-xl">
              Create a local account in seconds. No credit card, no external keys, and complete export access from your first record.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <Button variant="primary" size="md" onClick={() => onOpenAuth('register')}>
                <span>Start your workspace</span>
                <ArrowRight size={16} weight="regular" />
              </Button>
              <Button variant="secondary" size="md" onClick={() => onOpenAuth('login')}>
                Sign in
              </Button>
            </div>
          </Surface>
        </RevealSection>
      </main>

      <footer className="max-w-6xl mx-auto px-6 py-12 border-t border-[var(--border-primary)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <BrandMark size={24} />
            <span className="title-4 text-[var(--text-primary)]">ResearchHub</span>
            <span className="caption-4 text-[var(--text-tertiary)] ml-2">
              Organize Knowledge. Advance Discovery.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 caption-2 text-[var(--text-secondary)]">
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-[var(--text-primary)] underline-offset-4 hover:underline cursor-pointer"
            >
              Privacy policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-[var(--text-primary)] underline-offset-4 hover:underline cursor-pointer"
            >
              Terms of use
            </button>
            <a href="#top" className="hover:text-[var(--text-primary)] underline-offset-4 hover:underline">
              Back to top
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

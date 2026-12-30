import React, { useMemo, useState } from 'react';
import { Copy, PencilSimple, Plus, Trash, UploadSimple, Warning } from '@phosphor-icons/react';
import {
  detectDuplicateReferences,
  formatCitation,
  generateCiteKey,
} from '../../lib/citations';
import { apiRequest } from '../../lib/api';
import type {
  CitationStyle,
  Paper,
  Project,
  ReferenceRecord,
} from '../../types/research';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  MetaRow,
  Modal,
  NoticeBanner,
  Select,
  Surface,
  TextArea,
} from '../ui';

export function LibraryModule({
  papers,
  projects,
  onSave,
  onDelete,
  onAddToReading,
}: {
  papers: Paper[];
  projects: Project[];
  onSave: (data: Partial<Paper>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onAddToReading: (paper: Paper) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Paper | null>(null);
  const [notice, setNotice] = useState('');

  const [title, setTitle] = useState('');
  const [authorsText, setAuthorsText] = useState('');
  const [year, setYear] = useState('');
  const [publicationDate, setPublicationDate] = useState('');
  const [venue, setVenue] = useState('');
  const [doi, setDoi] = useState('');
  const [url, setUrl] = useState('');
  const [abstract, setAbstract] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [projectId, setProjectId] = useState('');
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return papers.filter((p) => {
      if (projectFilter !== 'all' && p.projectId !== projectFilter) return false;
      if (!q) return true;
      return `${p.title} ${p.authors.join(' ')} ${p.venue} ${p.abstract} ${p.keywords.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [papers, search, projectFilter]);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setAuthorsText('');
    setYear('');
    setPublicationDate('');
    setVenue('');
    setDoi('');
    setUrl('');
    setAbstract('');
    setKeywordsText('');
    setProjectId(projects[0]?.id || '');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p: Paper) => {
    setEditing(p);
    setTitle(p.title);
    setAuthorsText(p.authors.join(', '));
    setYear(p.year);
    setPublicationDate(p.publicationDate);
    setVenue(p.venue);
    setDoi(p.doi);
    setUrl(p.url);
    setAbstract(p.abstract);
    setKeywordsText(p.keywords.join(', '));
    setProjectId(p.projectId);
    setError('');
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Enter the paper title.');
      return;
    }
    await onSave(
      {
        title: title.trim(),
        authors: authorsText
          .split(/[;,]/)
          .map((a) => a.trim())
          .filter(Boolean),
        year: year.trim(),
        publicationDate,
        venue: venue.trim(),
        doi: doi.trim(),
        url: url.trim(),
        abstract: abstract.trim(),
        keywords: keywordsText
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
        projectId,
        verificationNote: editing?.verificationNote || 'Entered locally. Not externally verified.',
      },
      editing?.id
    );
    setModalOpen(false);
    setNotice(editing ? 'Paper record updated.' : 'Paper added to local library.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Literature library</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Catalog titles, authors, publication dates, abstracts, and keywords locally.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openNew}>
          <Plus size={16} weight="regular" />
          <span>Add paper</span>
        </Button>
      </div>

      {notice ? <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} /> : null}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles, authors, abstracts, or keywords"
          />
        </div>
        <div className="sm:w-56">
          <Select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
            <option value="all">All projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No paper records stored"
          description="Add papers manually here or import BibTeX and RIS files from the Reference Manager."
          actionLabel="Add paper"
          onAction={openNew}
        />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl">
          {filtered.map((p) => (
            <div key={p.id} className="p-5 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="title-2 text-[var(--text-primary)]">{p.title}</h2>
                  <MetaRow
                    items={[
                      p.authors.join(', ') || 'No authors listed',
                      p.year || 'n.d.',
                      p.venue || 'Unspecified venue',
                      p.doi ? `DOI ${p.doi}` : '',
                    ]}
                    className="mt-1"
                  />
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="secondary"
                    size="xsm"
                    onClick={async () => {
                      await onAddToReading(p);
                      setNotice(`Added "${p.title}" to reading queue.`);
                    }}
                  >
                    Queue reading
                  </Button>
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label={`Edit ${p.title}`}
                    className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-primary-hover)] cursor-pointer"
                  >
                    <PencilSimple size={16} weight="regular" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(p.id)}
                    aria-label={`Delete ${p.title}`}
                    className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error)] cursor-pointer"
                  >
                    <Trash size={16} weight="regular" />
                  </button>
                </div>
              </div>
              {p.abstract ? (
                <p className="body-6 text-[var(--text-secondary)]">{p.abstract}</p>
              ) : null}
              <MetaRow
                items={[
                  ...p.keywords.slice(0, 5),
                  p.verificationNote || 'Locally stored record (unverified offline)',
                ]}
              />
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit paper record' : 'Add paper record'} onClose={() => setModalOpen(false)} wide>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <FieldLabel htmlFor="pap-title" required>Title</FieldLabel>
            <Input id="pap-title" value={title} onChange={(e) => setTitle(e.target.value)} error={error} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="pap-authors">Authors (separate with semicolons or commas)</FieldLabel>
              <Input id="pap-authors" value={authorsText} onChange={(e) => setAuthorsText(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="pap-project">Project</FieldLabel>
              <Select id="pap-project" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                <option value="">Unassigned</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="pap-year">Year</FieldLabel>
              <Input id="pap-year" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2026" />
            </div>
            <div>
              <FieldLabel htmlFor="pap-date">Publication date</FieldLabel>
              <Input id="pap-date" type="date" value={publicationDate} onChange={(e) => setPublicationDate(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="pap-venue">Journal or venue</FieldLabel>
              <Input id="pap-venue" value={venue} onChange={(e) => setVenue(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="pap-doi">DOI (stored locally only)</FieldLabel>
              <Input id="pap-doi" value={doi} onChange={(e) => setDoi(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="pap-url">Source URL</FieldLabel>
              <Input id="pap-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="pap-abstract">Abstract</FieldLabel>
            <TextArea id="pap-abstract" rows={4} value={abstract} onChange={(e) => setAbstract(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="pap-kw">Keywords (comma separated)</FieldLabel>
            <Input id="pap-kw" value={keywordsText} onChange={(e) => setKeywordsText(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">
              {editing ? 'Save changes' : 'Save paper'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function ReferencesModule({
  references,
  projects,
  defaultStyle,
  onSave,
  onDelete,
  onRefreshWorkspace,
}: {
  references: ReferenceRecord[];
  projects: Project[];
  defaultStyle: CitationStyle;
  onSave: (data: Partial<ReferenceRecord>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onRefreshWorkspace: () => Promise<void>;
}) {
  const [style, setStyle] = useState<CitationStyle>(defaultStyle);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState<ReferenceRecord | null>(null);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Manual form
  const [entryType, setEntryType] = useState<ReferenceRecord['entryType']>('article');
  const [citeKey, setCiteKey] = useState('');
  const [title, setTitle] = useState('');
  const [authorsText, setAuthorsText] = useState('');
  const [year, setYear] = useState('');
  const [venue, setVenue] = useState('');
  const [volume, setVolume] = useState('');
  const [issue, setIssue] = useState('');
  const [pages, setPages] = useState('');
  const [publisher, setPublisher] = useState('');
  const [doi, setDoi] = useState('');
  const [url, setUrl] = useState('');
  const [projectId, setProjectId] = useState('');
  const [notes, setNotes] = useState('');

  // Import state
  const [importFormat, setImportFormat] = useState<'bibtex' | 'ris'>('bibtex');
  const [importText, setImportText] = useState('');
  const [alsoLibrary, setAlsoLibrary] = useState(true);
  const [importing, setImporting] = useState(false);

  const duplicates = useMemo(() => detectDuplicateReferences(references), [references]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return references.filter((r) => {
      if (!q) return true;
      return `${r.title} ${r.authors.join(' ')} ${r.citeKey} ${r.doi} ${r.venue}`
        .toLowerCase()
        .includes(q);
    });
  }, [references, search]);

  const openNew = () => {
    setEditing(null);
    setEntryType('article');
    setCiteKey('');
    setTitle('');
    setAuthorsText('');
    setYear('');
    setVenue('');
    setVolume('');
    setIssue('');
    setPages('');
    setPublisher('');
    setDoi('');
    setUrl('');
    setProjectId(projects[0]?.id || '');
    setNotes('');
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEdit = (r: ReferenceRecord) => {
    setEditing(r);
    setEntryType(r.entryType);
    setCiteKey(r.citeKey);
    setTitle(r.title);
    setAuthorsText(r.authors.join('; '));
    setYear(r.year);
    setVenue(r.venue);
    setVolume(r.volume);
    setIssue(r.issue);
    setPages(r.pages);
    setPublisher(r.publisher);
    setDoi(r.doi);
    setUrl(r.url);
    setProjectId(r.projectId);
    setNotes(r.notes);
    setErrorMsg('');
    setModalOpen(true);
  };

  const submitManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Enter a reference title.');
      return;
    }
    const authors = authorsText
      .split(';')
      .map((a) => a.trim())
      .filter(Boolean);
    await onSave(
      {
        entryType,
        citeKey: citeKey.trim() || generateCiteKey(authors, year, title),
        title: title.trim(),
        authors,
        year: year.trim(),
        venue: venue.trim(),
        volume: volume.trim(),
        issue: issue.trim(),
        pages: pages.trim(),
        publisher: publisher.trim(),
        doi: doi.trim(),
        url: url.trim(),
        projectId,
        notes: notes.trim(),
        tags: editing?.tags || [],
        paperId: editing?.paperId || '',
      },
      editing?.id
    );
    setModalOpen(false);
    setNotice(editing ? 'Reference updated.' : 'Reference saved locally.');
  };

  const submitImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setImporting(true);
    try {
      const res = await apiRequest<{ importedCount: number }>('/api/import/references', {
        method: 'POST',
        body: JSON.stringify({
          format: importFormat,
          content: importText,
          projectId: projects[0]?.id || '',
          alsoAddToLibrary: alsoLibrary,
        }),
      });
      await onRefreshWorkspace();
      setImportOpen(false);
      setImportText('');
      setNotice(`Imported ${res.importedCount} ${importFormat.toUpperCase()} record(s). Marked locally as unverified offline.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice('Citation copied to clipboard.');
    } catch {
      setErrorMsg('Clipboard access is unavailable. Select the text manually to copy.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Reference manager</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Format citations, detect local duplicates, and import BibTeX or RIS files.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => { setErrorMsg(''); setImportOpen(true); }}>
            <UploadSimple size={16} weight="regular" />
            <span>Import BibTeX or RIS</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openNew}>
            <Plus size={16} weight="regular" />
            <span>Add reference</span>
          </Button>
        </div>
      </div>

      {notice ? <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} /> : null}
      {errorMsg && !importOpen && !modalOpen ? (
        <NoticeBanner tone="error" message={errorMsg} onDismiss={() => setErrorMsg('')} />
      ) : null}

      {duplicates.length > 0 ? (
        <Surface className="p-5 bg-[var(--surface-warning-subtle)]">
          <div className="flex items-start gap-2">
            <Warning size={18} weight="regular" className="text-[var(--text-warning)] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="title-4 text-[var(--text-warning)]">
                {duplicates.length} possible duplicate group(s) detected locally
              </p>
              {duplicates.map((g, idx) => (
                <p key={idx} className="caption-2 text-[var(--text-primary)]">
                  {g.reason}: {g.items.map((i) => i.citeKey).join(', ')}
                </p>
              ))}
            </div>
          </div>
        </Surface>
      ) : null}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)]">
          {(['apa', 'mla', 'chicago', 'ieee', 'harvard', 'bibtex'] as CitationStyle[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStyle(s)}
              className={`button-xsm px-3 py-1.5 rounded-md cursor-pointer uppercase motion-surface ${
                style === s
                  ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] border border-[var(--border-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="w-full md:w-64">
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter references"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No references recorded yet"
          description="Enter citations manually or paste exported BibTeX and RIS blocks to parse them locally."
          actionLabel="Add reference"
          onAction={openNew}
          secondaryLabel="Import BibTeX or RIS"
          onSecondary={() => setImportOpen(true)}
        />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl">
          {filtered.map((ref) => {
            const formatted = formatCitation(ref, style);
            return (
              <div key={ref.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="title-3 text-[var(--text-primary)]">{ref.title}</h2>
                    <MetaRow items={[ref.citeKey, ref.entryType, ref.year || 'n.d.', ref.doi ? `DOI ${ref.doi}` : 'Local record']} />
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="secondary" size="xsm" onClick={() => copyText(formatted)}>
                      <Copy size={14} weight="regular" />
                      <span>Copy</span>
                    </Button>
                    <button
                      type="button"
                      onClick={() => openEdit(ref)}
                      aria-label={`Edit ${ref.citeKey}`}
                      className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-primary-hover)] cursor-pointer"
                    >
                      <PencilSimple size={16} weight="regular" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(ref.id)}
                      aria-label={`Delete ${ref.citeKey}`}
                      className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error)] cursor-pointer"
                    >
                      <Trash size={16} weight="regular" />
                    </button>
                  </div>
                </div>
                <pre
                  className={`p-3 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] whitespace-pre-wrap break-words ${
                    style === 'bibtex' ? 'font-mono-data text-xs' : 'body-6'
                  }`}
                >
                  {formatted}
                </pre>
              </div>
            );
          })}
        </div>
      )}

      {/* Manual entry modal */}
      <Modal open={modalOpen} title={editing ? 'Edit reference' : 'Add reference'} onClose={() => setModalOpen(false)} wide>
        <form onSubmit={submitManual} className="space-y-4">
          {errorMsg ? <NoticeBanner tone="error" message={errorMsg} /> : null}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="ref-type">Entry type</FieldLabel>
              <Select id="ref-type" value={entryType} onChange={(e) => setEntryType(e.target.value as ReferenceRecord['entryType'])}>
                <option value="article">Article</option>
                <option value="book">Book</option>
                <option value="inproceedings">Conference paper</option>
                <option value="thesis">Thesis</option>
                <option value="report">Report</option>
                <option value="misc">Miscellaneous</option>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="ref-key">Cite key</FieldLabel>
              <Input id="ref-key" value={citeKey} onChange={(e) => setCiteKey(e.target.value)} placeholder="Auto generated if blank" />
            </div>
            <div>
              <FieldLabel htmlFor="ref-year">Year</FieldLabel>
              <Input id="ref-year" value={year} onChange={(e) => setYear(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="ref-title" required>Title</FieldLabel>
            <Input id="ref-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="ref-authors">Authors (separate multiple authors with semicolons)</FieldLabel>
            <Input id="ref-authors" value={authorsText} onChange={(e) => setAuthorsText(e.target.value)} placeholder="Last, First; Last, First" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <FieldLabel htmlFor="ref-venue">Journal or venue</FieldLabel>
              <Input id="ref-venue" value={venue} onChange={(e) => setVenue(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ref-vol">Volume</FieldLabel>
              <Input id="ref-vol" value={volume} onChange={(e) => setVolume(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ref-issue">Issue</FieldLabel>
              <Input id="ref-issue" value={issue} onChange={(e) => setIssue(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="ref-pages">Pages</FieldLabel>
              <Input id="ref-pages" value={pages} onChange={(e) => setPages(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ref-doi">DOI</FieldLabel>
              <Input id="ref-doi" value={doi} onChange={(e) => setDoi(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ref-pub">Publisher</FieldLabel>
              <Input id="ref-pub" value={publisher} onChange={(e) => setPublisher(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="ref-notes">Notes</FieldLabel>
            <TextArea id="ref-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">
              {editing ? 'Save changes' : 'Save reference'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Import modal */}
      <Modal open={importOpen} title="Import BibTeX or RIS locally" onClose={() => setImportOpen(false)} wide>
        <form onSubmit={submitImport} className="space-y-4">
          {errorMsg ? <NoticeBanner tone="error" message={errorMsg} /> : null}
          <p className="body-6 text-[var(--text-secondary)]">
            Parsing runs entirely inside your local server. Imported items are marked as unverified offline until you review them directly.
          </p>
          <div className="flex items-center gap-2">
            {(['bibtex', 'ris'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setImportFormat(fmt)}
                className={`button-sm px-3 py-2 rounded-lg uppercase cursor-pointer ${
                  importFormat === fmt
                    ? 'bg-[var(--action-primary)] text-[#faf8f4]'
                    : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)]'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
          <div>
            <FieldLabel htmlFor="import-text" required>Paste {importFormat.toUpperCase()} entries</FieldLabel>
            <TextArea
              id="import-text"
              rows={8}
              className="font-mono-data text-xs"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={
                importFormat === 'bibtex'
                  ? '@article{key2026,\n  author = {Surname, Name},\n  title = {Entry Title},\n  year = {2026}\n}'
                  : 'TY  - JOUR\nTI  - Entry Title\nAU  - Surname, Name\nPY  - 2026\nER  - '
              }
            />
          </div>
          <label className="flex items-center gap-2 body-6 text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={alsoLibrary}
              onChange={(e) => setAlsoLibrary(e.target.checked)}
            />
            <span>Also create matching entries in Literature Library</span>
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setImportOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={importing}>
              {importing ? 'Importing' : 'Parse and import'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

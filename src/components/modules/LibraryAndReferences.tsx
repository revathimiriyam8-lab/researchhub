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

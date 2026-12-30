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

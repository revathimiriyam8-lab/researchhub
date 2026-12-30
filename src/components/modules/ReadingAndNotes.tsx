import React, { useMemo, useState } from 'react';
import { LinkSimple, PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import type {
  Paper,
  Project,
  ReadingItem,
  ReadingStatus,
  ResearchNote,
} from '../../types/research';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  MetaRow,
  Modal,
  Select,
  Surface,
  TextArea,
} from '../ui';

export function ReadingModule({
  readingItems,
  papers,
  projects,
  onSave,
  onDelete,
}: {
  readingItems: ReadingItem[];
  papers: Paper[];
  projects: Project[];
  onSave: (data: Partial<ReadingItem>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [statusFilter, setStatusFilter] = useState<'all' | ReadingStatus>('all');
  const [selected, setSelected] = useState<ReadingItem | null>(readingItems[0] || null);
  const [modalOpen, setModalOpen] = useState(false);

  const [paperId, setPaperId] = useState('');
  const [listName, setListName] = useState('Core Reading Queue');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const [annSection, setAnnSection] = useState('');
  const [annQuote, setAnnQuote] = useState('');
  const [annComment, setAnnComment] = useState('');

  const paperMap = useMemo(() => new Map(papers.map((p) => [p.id, p])), [papers]);

  const filtered = readingItems.filter(
    (r) => statusFilter === 'all' || r.status === statusFilter
  );

  const activeItem = selected ? readingItems.find((i) => i.id === selected.id) || null : filtered[0] || null;

  const createItem = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      paperId,
      projectId: projects[0]?.id || '',
      listName: listName.trim() || 'Reading List',
      status: 'unread',
      progress: 0,
      summary: '',
      keyTakeaways: [],
      annotations: [],
      priority,
    });
    setModalOpen(false);
  };

  const addAnnotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem || (!annQuote.trim() && !annComment.trim())) return;
    const nextAnnotations = [
      ...activeItem.annotations,
      {
        id: `ann_${Date.now()}`,
        pageOrSection: annSection.trim() || 'General',
        quote: annQuote.trim(),
        comment: annComment.trim(),

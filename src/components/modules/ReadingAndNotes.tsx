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
        createdAt: new Date().toISOString(),
      },
    ];
    await onSave({ annotations: nextAnnotations }, activeItem.id);
    setAnnSection('');
    setAnnQuote('');
    setAnnComment('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Reading workspace</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Organize reading lists, track progress, write summaries, and add section annotations.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setPaperId(papers[0]?.id || '');
            setModalOpen(true);
          }}
        >
          <Plus size={16} weight="regular" />
          <span>Add to reading list</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)] w-fit">
        {(['all', 'unread', 'in_progress', 'completed', 'revisit'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`button-xsm px-3 py-1.5 rounded-md cursor-pointer capitalize ${
              statusFilter === s
                ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] border border-[var(--border-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Reading queue is empty"
          description="Queue papers from your Literature Library or add a reading item here to log summaries and annotations."
          actionLabel="Add reading item"
          onAction={() => {
            setPaperId(papers[0]?.id || '');
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 divide-y divide-[var(--border-subtle)] bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl overflow-hidden">
            {filtered.map((item) => {
              const paper = paperMap.get(item.paperId);
              const isActive = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className={`w-full text-left p-4 motion-surface cursor-pointer ${
                    isActive ? 'bg-[var(--surface-primary-selected)]' : 'hover:bg-[var(--surface-primary-hover)]'
                  }`}
                >
                  <p className="title-4 text-[var(--text-primary)] truncate">
                    {paper?.title || item.listName}
                  </p>
                  <MetaRow
                    items={[
                      item.listName,
                      item.status.replace('_', ' '),

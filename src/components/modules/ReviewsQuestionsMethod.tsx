import React, { useState } from 'react';
import { PencilSimple, Plus, Printer, Trash } from '@phosphor-icons/react';
import type {
  LiteratureReviewSection,
  MethodologyPlan,
  MethodologyVariable,
  Paper,
  Project,
  ResearchQuestion,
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

export function LiteratureReviewModule({
  reviews,
  papers,
  projects,
  onSave,
  onDelete,
}: {
  reviews: LiteratureReviewSection[];
  papers: Paper[];
  projects: Project[];
  onSave: (data: Partial<LiteratureReviewSection>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LiteratureReviewSection | null>(null);
  const [title, setTitle] = useState('');
  const [theme, setTheme] = useState('');
  const [synthesis, setSynthesis] = useState('');
  const [projectId, setProjectId] = useState('');

  const [compPaperId, setCompPaperId] = useState('');
  const [compSummary, setCompSummary] = useState('');
  const [compMethod, setCompMethod] = useState('');
  const [compFindings, setCompFindings] = useState('');
  const [compLimit, setCompLimit] = useState('');
  const [addingToId, setAddingToId] = useState<string | null>(null);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setTheme('');
    setSynthesis('');
    setProjectId(projects[0]?.id || '');
    setModalOpen(true);
  };

  const openEdit = (r: LiteratureReviewSection) => {
    setEditing(r);
    setTitle(r.title);
    setTheme(r.theme);
    setSynthesis(r.synthesis);
    setProjectId(r.projectId);
    setModalOpen(true);
  };

  const submitSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onSave(
      {
        title: title.trim(),
        theme: theme.trim(),
        synthesis,
        projectId,
        order: editing?.order || reviews.length + 1,
        entries: editing?.entries || [],
      },
      editing?.id
    );
    setModalOpen(false);
  };

  const addComparison = async (section: LiteratureReviewSection) => {
    await onSave(
      {
        entries: [
          ...section.entries,
          {
            paperId: compPaperId,
            summary: compSummary.trim(),
            methodology: compMethod.trim(),
            keyFindings: compFindings.trim(),
            limitations: compLimit.trim(),
          },
        ],
      },
      section.id
    );
    setCompPaperId('');
    setCompSummary('');
    setCompMethod('');
    setCompFindings('');
    setCompLimit('');
    setAddingToId(null);
  };

  const paperTitle = (id: string) => papers.find((p) => p.id === id)?.title || 'Unlinked source';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Literature review</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Group papers by theme, compare findings side by side, and print review sections.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer size={16} weight="regular" />
            <span>Print review</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openNew}>
            <Plus size={16} weight="regular" />
            <span>New theme section</span>
          </Button>
        </div>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          title="No review sections created"
          description="Create thematic sections to synthesize research findings and compare methods across papers."
          actionLabel="Create theme section"
          onAction={openNew}
        />
      ) : (
        <div className="space-y-6">
          {reviews.map((sec) => (
            <Surface key={sec.id} className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="heading-5 text-[var(--text-primary)]">{sec.title}</h2>
                  <MetaRow items={[sec.theme || 'General theme', `${sec.entries.length} compared source(s)`]} className="mt-1" />
                </div>
                <div className="flex items-center gap-1 no-print shrink-0">
                  <Button variant="secondary" size="xsm" onClick={() => setAddingToId(addingToId === sec.id ? null : sec.id)}>
                    Add comparison row
                  </Button>
                  <button
                    type="button"

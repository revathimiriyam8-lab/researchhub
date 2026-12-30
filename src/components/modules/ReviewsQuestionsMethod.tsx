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

import React, { useMemo, useState } from 'react';
import { Paperclip, PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import { apiRequest, downloadExportFile } from '../../lib/api';
import type {
  ExperimentLog,
  MethodologyPlan,
  Project,
  ResearchTask,
  TaskPriority,
  TaskStatus,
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

export function ExperimentsModule({
  experiments,
  projects,
  methodologies,
  onSave,
  onDelete,
  onRefreshWorkspace,
}: {
  experiments: ExperimentLog[];
  projects: Project[];
  methodologies: MethodologyPlan[];
  onSave: (data: Partial<ExperimentLog>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onRefreshWorkspace: () => Promise<void>;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ExperimentLog | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState<ExperimentLog['status']>('planned');
  const [procedure, setProcedure] = useState('');
  const [observations, setObservations] = useState('');
  const [results, setResults] = useState('');
  const [nextSteps, setNextSteps] = useState('');
  const [projectId, setProjectId] = useState('');
  const [methodologyId, setMethodologyId] = useState('');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setDate(new Date().toISOString().slice(0, 10));
    setStatus('planned');
    setProcedure('');
    setObservations('');
    setResults('');
    setNextSteps('');
    setProjectId(projects[0]?.id || '');
    setMethodologyId(methodologies[0]?.id || '');
    setModalOpen(true);
  };

  const openEdit = (ex: ExperimentLog) => {
    setEditing(ex);
    setTitle(ex.title);
    setDate(ex.date);
    setStatus(ex.status);
    setProcedure(ex.procedure);
    setObservations(ex.observations);
    setResults(ex.results);
    setNextSteps(ex.nextSteps);
    setProjectId(ex.projectId);
    setMethodologyId(ex.methodologyId);
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onSave(

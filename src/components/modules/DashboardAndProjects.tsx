import React, { useMemo, useState } from 'react';
import { PencilSimple, Plus, Trash, ArrowRight } from '@phosphor-icons/react';
import type {
  ModuleKey,
  Project,
  ProjectStatus,
  WorkspacePayload,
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

export function DashboardModule({
  workspace,
  onNavigate,
  onLoadTemplates,
  loadingTemplates,
}: {
  workspace: WorkspacePayload;
  onNavigate: (mod: ModuleKey) => void;
  onLoadTemplates: () => void;
  loadingTemplates: boolean;
}) {
  const activeProjects = workspace.projects.filter((p) => p.status === 'active').length;
  const completedReading = workspace.readingItems.filter((r) => r.status === 'completed').length;
  const avgReading =
    workspace.readingItems.length > 0
      ? Math.round(
          workspace.readingItems.reduce((acc, r) => acc + (r.progress || 0), 0) /
            workspace.readingItems.length
        )
      : 0;
  const pendingTasks = workspace.tasks.filter((t) => t.status !== 'done');
  const recentNotes = [...workspace.notes].slice(0, 4);
  const recentActivity = workspace.activity.slice(0, 8);

  const isEmpty =
    workspace.projects.length === 0 &&
    workspace.papers.length === 0 &&
    workspace.notes.length === 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Research dashboard</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Overview for {workspace.user.name} · stored privately in local JSON files
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => onNavigate('projects')}>
            <Plus size={16} weight="regular" />
            <span>New project</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => onNavigate('library')}>
            <Plus size={16} weight="regular" />
            <span>Add paper</span>
          </Button>
        </div>
      </div>

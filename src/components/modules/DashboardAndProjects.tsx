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

      {isEmpty ? (
        <EmptyState
          title="Your research archive is ready"
          description="Start cleanly by creating your first project, or load clearly labeled starter template records to explore how all fifteen modules connect without fabricated academic citations."
          actionLabel="Create first project"
          onAction={() => onNavigate('projects')}
          secondaryLabel={loadingTemplates ? 'Loading templates' : 'Load starter template'}
          onSecondary={onLoadTemplates}
        />
      ) : null}

      {/* Summary metrics strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="text-left bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl p-5 hover:border-[var(--border-strong)] motion-surface cursor-pointer"
        >
          <span className="caption-4 text-[var(--text-tertiary)]">Active projects</span>
          <p className="heading-4 text-[var(--text-primary)] mt-1 tabular-nums">{activeProjects}</p>
          <span className="caption-5 text-[var(--text-secondary)] tabular-nums">
            {workspace.projects.length} total
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reading')}
          className="text-left bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl p-5 hover:border-[var(--border-strong)] motion-surface cursor-pointer"
        >
          <span className="caption-4 text-[var(--text-tertiary)]">Reading progress</span>
          <p className="heading-4 text-[var(--text-primary)] mt-1 tabular-nums">{avgReading}%</p>
          <span className="caption-5 text-[var(--text-secondary)] tabular-nums">
            {completedReading} of {workspace.readingItems.length} completed
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="text-left bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl p-5 hover:border-[var(--border-strong)] motion-surface cursor-pointer"
        >
          <span className="caption-4 text-[var(--text-tertiary)]">Pending tasks</span>
          <p className="heading-4 text-[var(--text-primary)] mt-1 tabular-nums">{pendingTasks.length}</p>
          <span className="caption-5 text-[var(--text-secondary)] tabular-nums">
            {workspace.tasks.filter((t) => t.milestone).length} milestones
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('references')}
          className="text-left bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl p-5 hover:border-[var(--border-strong)] motion-surface cursor-pointer"
        >
          <span className="caption-4 text-[var(--text-tertiary)]">Sources and notes</span>
          <p className="heading-4 text-[var(--text-primary)] mt-1 tabular-nums">
            {workspace.references.length}
          </p>
          <span className="caption-5 text-[var(--text-secondary)] tabular-nums">
            {workspace.notes.length} notes · {workspace.datasets.length} datasets
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Surface className="lg:col-span-7 p-6">
          <div className="flex items-center justify-between gap-4 mb-4">

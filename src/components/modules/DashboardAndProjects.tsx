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
            <h2 className="heading-6 text-[var(--text-primary)]">Projects and upcoming tasks</h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="caption-3 text-[var(--text-brand)] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>All tasks</span>
              <ArrowRight size={14} weight="regular" />
            </button>
          </div>
          {workspace.projects.length === 0 && pendingTasks.length === 0 ? (
            <p className="body-6 text-[var(--text-secondary)] py-4">
              No active projects or tasks recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {workspace.projects.slice(0, 4).map((p) => (
                <div key={p.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="title-4 text-[var(--text-primary)] truncate">{p.title}</p>
                    <MetaRow items={[p.topic || 'General', p.status, p.deadline ? `Due ${p.deadline}` : 'No deadline']} />
                  </div>
                  <Button variant="tertiary" size="xsm" onClick={() => onNavigate('projects')}>
                    Open
                  </Button>
                </div>
              ))}
              {pendingTasks.slice(0, 4).map((t) => (
                <div key={t.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="body-5 text-[var(--text-primary)] truncate">{t.title}</p>
                    <MetaRow items={[t.milestone ? 'Milestone' : 'Task', t.priority, t.dueDate || 'Unscheduled']} />
                  </div>
                  <span className="caption-4 text-[var(--text-tertiary)] shrink-0">{t.status.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          )}
        </Surface>

        <Surface className="lg:col-span-5 p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="heading-6 text-[var(--text-primary)]">Recent notes</h2>
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="caption-3 text-[var(--text-brand)] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>All notes</span>
              <ArrowRight size={14} weight="regular" />
            </button>
          </div>
          {recentNotes.length === 0 ? (
            <p className="body-6 text-[var(--text-secondary)] py-4">
              Your research notes will appear here once saved.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {recentNotes.map((n) => (
                <div key={n.id} className="py-3">
                  <p className="title-4 text-[var(--text-primary)] truncate">{n.title}</p>
                  <p className="caption-2 text-[var(--text-secondary)] line-clamp-2 mt-1">
                    {n.content}
                  </p>
                  <MetaRow items={[n.folder || 'General', n.tags.slice(0, 2).join(', ')]} className="mt-1" />
                </div>
              ))}
            </div>
          )}
        </Surface>
      </div>

      <Surface className="p-6">
        <h2 className="heading-6 text-[var(--text-primary)] mb-4">Research activity</h2>
        {recentActivity.length === 0 ? (
          <p className="body-6 text-[var(--text-secondary)]">Activity across your modules will appear here.</p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {recentActivity.map((ev) => (
              <div key={ev.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <p className="body-6 text-[var(--text-primary)]">{ev.summary}</p>
                <MetaRow items={[ev.module, new Date(ev.createdAt).toLocaleDateString()]} />
              </div>
            ))}
          </div>
        )}
      </Surface>
    </div>
  );
}

export function ProjectsModule({
  projects,
  onSave,
  onDelete,
}: {
  projects: Project[];
  onSave: (data: Partial<Project>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [filter, setFilter] = useState<'all' | ProjectStatus>('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);

  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('active');
  const [deadline, setDeadline] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter !== 'all' && p.status !== filter) return false;
      if (!q) return true;
      return `${p.title} ${p.topic} ${p.description} ${p.tags.join(' ')}`.toLowerCase().includes(q);
    });
  }, [projects, filter, search]);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setTopic('');
    setDescription('');
    setObjectivesText('');
    setStatus('active');
    setDeadline('');
    setTagsText('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p);
    setTitle(p.title);
    setTopic(p.topic);
    setDescription(p.description);
    setObjectivesText(p.objectives.join('\n'));
    setStatus(p.status);
    setDeadline(p.deadline);
    setTagsText(p.tags.join(', '));
    setError('');
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Enter a project title.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(
        {
          title: title.trim(),
          topic: topic.trim(),
          description: description.trim(),
          objectives: objectivesText
            .split('\n')
            .map((o) => o.trim())
            .filter(Boolean),
          status,
          deadline,
          tags: tagsText
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        },
        editing?.id
      );
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  const statuses: Array<'all' | ProjectStatus> = ['all', 'planning', 'active', 'review', 'completed', 'archived'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Research projects</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Organize objectives, topics, deadlines, and study status.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openNew}>
          <Plus size={16} weight="regular" />
          <span>New project</span>
        </Button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)]">
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`button-xsm px-3 py-1.5 rounded-md cursor-pointer capitalize motion-surface ${
                filter === st
                  ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] border border-[var(--border-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="w-full md:w-64">
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter projects"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={projects.length === 0 ? 'No research projects yet' : 'No matching projects'}
          description={
            projects.length === 0
              ? 'Create a project to group papers, notes, experiments, tasks, and writing drafts.'
              : 'Adjust your search term or status filter to view saved projects.'
          }
          actionLabel={projects.length === 0 ? 'Create project' : undefined}
          onAction={projects.length === 0 ? openNew : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((p) => (
            <Surface key={p.id} className="p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="heading-6 text-[var(--text-primary)]">{p.title}</h2>
                    <MetaRow
                      items={[
                        p.topic || 'General inquiry',
                        p.status,
                        p.deadline ? `Deadline ${p.deadline}` : 'No deadline',
                      ]}
                      className="mt-1"
                    />
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={`Edit ${p.title}`}
                      className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-primary-hover)] hover:text-[var(--text-primary)] cursor-pointer"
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
                {p.description ? (
                  <p className="body-6 text-[var(--text-secondary)] mt-3">{p.description}</p>
                ) : null}
                {p.objectives.length > 0 ? (
                  <ul className="mt-4 space-y-1 list-disc pl-5 body-6 text-[var(--text-primary)]">
                    {p.objectives.map((obj, idx) => (
                      <li key={idx}>{obj}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
              {p.tags.length > 0 ? <MetaRow items={p.tags} /> : null}
            </Surface>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit project' : 'New research project'} onClose={() => setModalOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <FieldLabel htmlFor="proj-title" required>Project title</FieldLabel>
            <Input id="proj-title" value={title} onChange={(e) => setTitle(e.target.value)} error={error} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="proj-topic">Topic</FieldLabel>
              <Input id="proj-topic" value={topic} onChange={(e) => setTopic(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="proj-status">Status</FieldLabel>
              <Select id="proj-status" value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="review">In review</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </Select>
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="proj-desc">Description</FieldLabel>
            <TextArea id="proj-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="proj-obj">Objectives (one per line)</FieldLabel>
            <TextArea id="proj-obj" rows={3} value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="proj-deadline">Deadline</FieldLabel>
              <Input id="proj-deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="proj-tags">Tags (comma separated)</FieldLabel>
              <Input id="proj-tags" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? 'Saving' : editing ? 'Save changes' : 'Create project'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

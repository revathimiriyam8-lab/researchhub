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
      {
        title: title.trim(),
        date,
        status,
        procedure,
        observations,
        results,
        nextSteps,
        projectId,
        methodologyId,
        tags: editing?.tags || [],
        attachments: editing?.attachments || [],
      },
      editing?.id
    );
    setModalOpen(false);
    setNotice(editing ? 'Experiment log updated.' : 'Experiment log saved.');
  };

  const handleFileAttach = async (expId: string, file: File) => {
    setErrorMsg('');
    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg('Attachment exceeds the 8 MB limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const resultStr = String(reader.result || '');
        const base64 = resultStr.includes(',') ? resultStr.split(',')[1] : resultStr;
        await apiRequest(`/api/experiments/${expId}/attachments`, {
          method: 'POST',
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream',
            contentBase64: base64,
          }),
        });
        await onRefreshWorkspace();
        setNotice(`Attached ${file.name} safely to local storage.`);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Experiment logbook</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Record trial dates, procedures, observations, outcomes, and safe local attachments.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openNew}>
          <Plus size={16} weight="regular" />
          <span>New log entry</span>
        </Button>
      </div>

      {notice ? <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} /> : null}
      {errorMsg ? <NoticeBanner tone="error" message={errorMsg} onDismiss={() => setErrorMsg('')} /> : null}

      {experiments.length === 0 ? (
        <EmptyState
          title="No experiment logs recorded"
          description="Log trial runs, setup details, observations, and attach CSV or image outputs stored locally."
          actionLabel="Log first experiment"
          onAction={openNew}
        />
      ) : (
        <div className="space-y-5">
          {experiments.map((ex) => (
            <Surface key={ex.id} className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="heading-6 text-[var(--text-primary)]">{ex.title}</h2>
                  <MetaRow
                    items={[
                      ex.date,
                      ex.status,
                      methodologies.find((m) => m.id === ex.methodologyId)?.title || '',
                    ]}
                    className="mt-1"
                  />
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <label className="button-xsm px-2.5 py-1.5 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--surface-secondary-hover)] inline-flex items-center gap-1 cursor-pointer">
                    <Paperclip size={14} weight="regular" />
                    <span>Attach file</span>
                    <input
                      type="file"
                      className="sr-only"
                      accept=".csv,.txt,.md,.bib,.ris,.json,.pdf,.png,.jpg,.jpeg"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileAttach(ex.id, f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button type="button" onClick={() => openEdit(ex)} aria-label="Edit log" className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-primary-hover)] cursor-pointer">
                    <PencilSimple size={16} weight="regular" />
                  </button>
                  <button type="button" onClick={() => onDelete(ex.id)} aria-label="Delete log" className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error)] cursor-pointer">
                    <Trash size={16} weight="regular" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 body-6">
                <div>
                  <p className="caption-3 text-[var(--text-tertiary)] mb-1">Procedure</p>
                  <p className="text-[var(--text-primary)] whitespace-pre-wrap">{ex.procedure || 'Not recorded'}</p>
                </div>
                <div>
                  <p className="caption-3 text-[var(--text-tertiary)] mb-1">Observations</p>
                  <p className="text-[var(--text-primary)] whitespace-pre-wrap">{ex.observations || 'Not recorded'}</p>
                </div>
                <div>
                  <p className="caption-3 text-[var(--text-tertiary)] mb-1">Results</p>
                  <p className="text-[var(--text-primary)] whitespace-pre-wrap">{ex.results || 'Pending'}</p>
                </div>
                <div>
                  <p className="caption-3 text-[var(--text-tertiary)] mb-1">Next steps</p>
                  <p className="text-[var(--text-secondary)] whitespace-pre-wrap">{ex.nextSteps || 'None listed'}</p>
                </div>
              </div>

              {ex.attachments && ex.attachments.length > 0 ? (
                <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap gap-2">
                  {ex.attachments.map((att) => (
                    <button
                      key={att.id}
                      type="button"
                      onClick={() => downloadExportFile(`/api/files/${encodeURIComponent(att.storedName)}`, att.originalName)}
                      className="button-xsm px-2.5 py-1 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[var(--text-brand)] hover:border-[var(--border-strong)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Paperclip size={13} weight="regular" />
                      <span>{att.originalName}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </Surface>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit experiment log' : 'New experiment log'} onClose={() => setModalOpen(false)} wide>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <FieldLabel htmlFor="exp-title" required>Experiment title</FieldLabel>
              <Input id="exp-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="exp-date">Date</FieldLabel>
              <Input id="exp-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="exp-status">Status</FieldLabel>
              <Select id="exp-status" value={status} onChange={(e) => setStatus(e.target.value as ExperimentLog['status'])}>
                <option value="planned">Planned</option>
                <option value="running">Running</option>
                <option value="completed">Completed</option>
                <option value="inconclusive">Inconclusive</option>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="exp-meth">Linked methodology</FieldLabel>
              <Select id="exp-meth" value={methodologyId} onChange={(e) => setMethodologyId(e.target.value)}>
                <option value="">None</option>
                {methodologies.map((m) => (
                  <option key={m.id} value={m.id}>{m.title}</option>
                ))}
              </Select>
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="exp-proc">Procedure</FieldLabel>
            <TextArea id="exp-proc" rows={3} value={procedure} onChange={(e) => setProcedure(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="exp-obs">Observations</FieldLabel>
              <TextArea id="exp-obs" rows={3} value={observations} onChange={(e) => setObservations(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="exp-res">Results</FieldLabel>
              <TextArea id="exp-res" rows={3} value={results} onChange={(e) => setResults(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="exp-next">Next steps</FieldLabel>
            <Input id="exp-next" value={nextSteps} onChange={(e) => setNextSteps(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Save log</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function TasksModule({
  tasks,
  projects,
  onSave,
  onDelete,
}: {
  tasks: ResearchTask[];
  projects: Project[];
  onSave: (data: Partial<ResearchTask>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [filter, setFilter] = useState<'all' | TaskStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [milestone, setMilestone] = useState(false);
  const [dependencyIds, setDependencyIds] = useState<string[]>([]);
  const [projectId, setProjectId] = useState('');

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => filter === 'all' || t.status === filter)
      .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
  }, [tasks, filter]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onSave({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      startDate,
      dueDate,
      milestone,
      dependencyIds,
      projectId,
      tags: [],
    });
    setTitle('');
    setDescription('');
    setDependencyIds([]);
    setMilestone(false);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Tasks and timeline</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Track research activities, deadlines, milestones, and task dependencies.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => { setProjectId(projects[0]?.id || ''); setModalOpen(true); }}>
          <Plus size={16} weight="regular" />
          <span>New task</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)] w-fit">
        {(['all', 'todo', 'in_progress', 'blocked', 'done'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`button-xsm px-3 py-1.5 rounded-md cursor-pointer capitalize ${
              filter === s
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
          title="No tasks scheduled"
          description="Add milestones and dated activities to keep literature reviews, experiments, and writing on schedule."
          actionLabel="Create task"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl">
          {filtered.map((t) => {
            const depNames = t.dependencyIds
              .map((did) => tasks.find((x) => x.id === did)?.title)
              .filter(Boolean);
            return (
              <div key={t.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`title-3 ${t.status === 'done' ? 'line-through text-[var(--text-tertiary)]' : 'text-[var(--text-primary)]'}`}>
                      {t.title}
                    </p>
                  </div>
                  {t.description ? <p className="body-6 text-[var(--text-secondary)]">{t.description}</p> : null}
                  <MetaRow
                    items={[
                      t.milestone ? 'Milestone' : 'Task',
                      t.priority,
                      t.startDate ? `Start ${t.startDate}` : '',
                      t.dueDate ? `Due ${t.dueDate}` : 'No due date',
                      depNames.length > 0 ? `Depends on: ${depNames.join(', ')}` : '',
                    ]}
                  />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Select
                    value={t.status}
                    onChange={(e) => onSave({ status: e.target.value as TaskStatus }, t.id)}
                    className="min-w-[130px]"
                  >
                    <option value="todo">To do</option>
                    <option value="in_progress">In progress</option>
                    <option value="blocked">Blocked</option>
                    <option value="done">Done</option>
                  </Select>
                  <button
                    type="button"
                    onClick={() => onDelete(t.id)}
                    aria-label={`Delete ${t.title}`}
                    className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error)] cursor-pointer"
                  >
                    <Trash size={16} weight="regular" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} title="New task or milestone" onClose={() => setModalOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <FieldLabel htmlFor="task-title" required>Task title</FieldLabel>
            <Input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="task-desc">Description</FieldLabel>
            <TextArea id="task-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="task-prio">Priority</FieldLabel>
              <Select id="task-prio" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="task-stat">Status</FieldLabel>
              <Select id="task-stat" value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="blocked">Blocked</option>
                <option value="done">Done</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="task-start">Start date</FieldLabel>
              <Input id="task-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="task-due">Due date</FieldLabel>
              <Input id="task-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>
          <label className="flex items-center gap-2 body-6 text-[var(--text-primary)] cursor-pointer">
            <input type="checkbox" checked={milestone} onChange={(e) => setMilestone(e.target.checked)} />
            <span>Mark as timeline milestone</span>
          </label>
          {tasks.length > 0 ? (
            <div>
              <FieldLabel>Depends on</FieldLabel>
              <div className="max-h-28 overflow-y-auto space-y-1 p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-secondary)]">
                {tasks.map((t) => (
                  <label key={t.id} className="flex items-center gap-2 caption-2 text-[var(--text-primary)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dependencyIds.includes(t.id)}
                      onChange={() =>
                        setDependencyIds((prev) =>
                          prev.includes(t.id) ? prev.filter((x) => x !== t.id) : [...prev, t.id]
                        )
                      }
                    />
                    <span className="truncate">{t.title}</span>
                  </label>
                ))}
              </div>
            </div>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Save task</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

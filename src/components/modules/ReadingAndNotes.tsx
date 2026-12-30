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
                      `${item.progress}%`,
                      item.priority,
                    ]}
                    className="mt-1"
                  />
                  <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--surface-tertiary)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--action-primary)]"
                      style={{ width: `${Math.min(100, Math.max(0, item.progress))}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {activeItem ? (
            <Surface className="lg:col-span-7 p-6 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="heading-6 text-[var(--text-primary)]">
                    {paperMap.get(activeItem.paperId)?.title || activeItem.listName}
                  </h2>
                  <MetaRow items={[activeItem.listName, activeItem.priority, `${activeItem.annotations.length} annotation(s)`]} />
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(activeItem.id)}
                  aria-label="Remove reading item"
                  className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error)] cursor-pointer"
                >
                  <Trash size={16} weight="regular" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel htmlFor="read-status">Reading status</FieldLabel>
                  <Select
                    id="read-status"
                    value={activeItem.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as ReadingStatus;
                      onSave(
                        {
                          status: nextStatus,
                          progress: nextStatus === 'completed' ? 100 : activeItem.progress,
                        },
                        activeItem.id
                      );
                    }}
                  >
                    <option value="unread">Unread</option>
                    <option value="in_progress">In progress</option>
                    <option value="completed">Completed</option>
                    <option value="revisit">Revisit</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel htmlFor="read-prog">Progress ({activeItem.progress}%)</FieldLabel>
                  <input
                    id="read-prog"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={activeItem.progress}
                    onChange={(e) => onSave({ progress: Number(e.target.value) }, activeItem.id)}
                    className="w-full accent-[#49384F] mt-2"
                  />
                </div>
              </div>

              <div>
                <FieldLabel htmlFor="read-summary">Critical summary</FieldLabel>
                <TextArea
                  id="read-summary"
                  rows={4}
                  key={activeItem.id}
                  defaultValue={activeItem.summary}
                  onBlur={(e) => {
                    if (e.target.value !== activeItem.summary) {
                      onSave({ summary: e.target.value }, activeItem.id);
                    }
                  }}
                  placeholder="Record main findings, methods, and relevance to your research question."
                />
              </div>

              <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)]">
                <h3 className="title-3 text-[var(--text-primary)]">Annotations</h3>
                {activeItem.annotations.length === 0 ? (
                  <p className="caption-2 text-[var(--text-secondary)]">No annotations recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {activeItem.annotations.map((ann) => (
                      <div key={ann.id} className="p-3 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)]">
                        <MetaRow items={[ann.pageOrSection, new Date(ann.createdAt).toLocaleDateString()]} />
                        {ann.quote ? (
                          <p className="body-6 text-[var(--text-primary)] mt-1">"{ann.quote}"</p>
                        ) : null}
                        {ann.comment ? (
                          <p className="caption-2 text-[var(--text-secondary)] mt-1">{ann.comment}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={addAnnotation} className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Input
                      value={annSection}
                      onChange={(e) => setAnnSection(e.target.value)}
                      placeholder="Page or section"
                    />
                    <div className="sm:col-span-2">
                      <Input
                        value={annQuote}
                        onChange={(e) => setAnnQuote(e.target.value)}
                        placeholder="Short passage or excerpt"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                      <Input
                        value={annComment}
                        onChange={(e) => setAnnComment(e.target.value)}
                        placeholder="Analytical commentary"
                      />
                    </div>
                    <Button type="submit" variant="secondary" size="sm">Add annotation</Button>
                  </div>
                </form>
              </div>
            </Surface>
          ) : null}
        </div>
      )}

      <Modal open={modalOpen} title="Add to reading workspace" onClose={() => setModalOpen(false)}>
        <form onSubmit={createItem} className="space-y-4">
          <div>
            <FieldLabel htmlFor="new-read-paper">Linked paper</FieldLabel>
            <Select id="new-read-paper" value={paperId} onChange={(e) => setPaperId(e.target.value)}>
              <option value="">Standalone reading item</option>
              {papers.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="new-read-list">Reading list name</FieldLabel>
              <Input id="new-read-list" value={listName} onChange={(e) => setListName(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="new-read-prio">Priority</FieldLabel>
              <Select id="new-read-prio" value={priority} onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Add item</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function NotesModule({
  notes,
  papers,
  projects,
  onSave,
  onDelete,
}: {
  notes: ResearchNote[];
  papers: Paper[];
  projects: Project[];
  onSave: (data: Partial<ResearchNote>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [folderFilter, setFolderFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ResearchNote | null>(null);
  const [selectedId, setSelectedId] = useState<string>(notes[0]?.id || '');

  const [title, setTitle] = useState('');
  const [folder, setFolder] = useState('General');
  const [content, setContent] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [linkedPaperIds, setLinkedPaperIds] = useState<string[]>([]);
  const [linkedNoteIds, setLinkedNoteIds] = useState<string[]>([]);
  const [projectId, setProjectId] = useState('');

  const folders = useMemo(
    () => Array.from(new Set(['General', ...notes.map((n) => n.folder || 'General')])),
    [notes]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (folderFilter !== 'all' && (n.folder || 'General') !== folderFilter) return false;
      if (!q) return true;
      return `${n.title} ${n.content} ${n.tags.join(' ')} ${n.folder}`.toLowerCase().includes(q);
    });
  }, [notes, search, folderFilter]);

  const activeNote = notes.find((n) => n.id === selectedId) || filtered[0] || null;
  const backlinks = activeNote
    ? notes.filter((other) => other.id !== activeNote.id && other.linkedNoteIds.includes(activeNote.id))
    : [];

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setFolder('General');
    setContent('');
    setTagsText('');
    setLinkedPaperIds([]);
    setLinkedNoteIds([]);
    setProjectId(projects[0]?.id || '');
    setModalOpen(true);
  };

  const openEdit = (n: ResearchNote) => {
    setEditing(n);
    setTitle(n.title);
    setFolder(n.folder || 'General');
    setContent(n.content);
    setTagsText(n.tags.join(', '));
    setLinkedPaperIds(n.linkedPaperIds || []);
    setLinkedNoteIds(n.linkedNoteIds || []);
    setProjectId(n.projectId || '');
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onSave(
      {
        title: title.trim(),
        folder: folder.trim() || 'General',
        content,
        tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
        linkedPaperIds,
        linkedNoteIds,
        linkedProjectIds: projectId ? [projectId] : [],
        projectId,
      },
      editing?.id
    );
    setModalOpen(false);
  };

  const toggleId = (arr: string[], id: string, setter: (v: string[]) => void) => {
    setter(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Research notes</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Structured notes with folders, tags, source links, and bidirectional backlinks.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openNew}>
          <Plus size={16} weight="regular" />
          <span>New note</span>
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search note titles, content, or tags" />
        </div>
        <div className="sm:w-52">
          <Select value={folderFilter} onChange={(e) => setFolderFilter(e.target.value)}>
            <option value="all">All folders</option>
            {folders.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No research notes yet"
          description="Create structured notes and connect them to papers and related notes to build a traceable archive."
          actionLabel="Create first note"
          onAction={openNew}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 divide-y divide-[var(--border-subtle)] bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl overflow-hidden">
            {filtered.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedId(n.id)}
                className={`w-full text-left p-4 cursor-pointer motion-surface ${
                  activeNote?.id === n.id ? 'bg-[var(--surface-primary-selected)]' : 'hover:bg-[var(--surface-primary-hover)]'
                }`}
              >
                <p className="title-4 text-[var(--text-primary)] truncate">{n.title}</p>
                <MetaRow items={[n.folder || 'General', n.tags.slice(0, 2).join(', ')]} className="mt-1" />
              </button>
            ))}
          </div>

          {activeNote ? (
            <Surface className="lg:col-span-8 p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="heading-5 text-[var(--text-primary)]">{activeNote.title}</h2>
                  <MetaRow
                    items={[
                      activeNote.folder || 'General',
                      ...activeNote.tags,
                      `Updated ${new Date(activeNote.updatedAt).toLocaleDateString()}`,
                    ]}
                    className="mt-1"
                  />
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="secondary" size="xsm" onClick={() => openEdit(activeNote)}>
                    <PencilSimple size={14} weight="regular" />
                    <span>Edit</span>
                  </Button>
                  <button
                    type="button"
                    onClick={() => onDelete(activeNote.id)}
                    aria-label="Delete note"
                    className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error)] cursor-pointer"
                  >
                    <Trash size={16} weight="regular" />
                  </button>
                </div>
              </div>

              <div className="whitespace-pre-wrap body-3 text-[var(--text-primary)] border-t border-[var(--border-subtle)] pt-4">
                {activeNote.content || 'Empty note. Click Edit to add content.'}
              </div>

              {activeNote.linkedPaperIds.length > 0 ? (
                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  <p className="title-5 text-[var(--text-tertiary)] mb-2">Linked sources</p>
                  <div className="space-y-1">
                    {activeNote.linkedPaperIds.map((pid) => {
                      const paper = papers.find((p) => p.id === pid);
                      return (
                        <p key={pid} className="body-6 text-[var(--text-brand)] flex items-center gap-2">
                          <LinkSimple size={14} weight="regular" />
                          <span>{paper?.title || 'Removed source'}</span>
                        </p>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {backlinks.length > 0 ? (
                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  <p className="title-5 text-[var(--text-tertiary)] mb-2">Backlinks from other notes</p>
                  <div className="flex flex-wrap gap-2">
                    {backlinks.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedId(b.id)}
                        className="button-xsm px-2.5 py-1 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        {b.title}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </Surface>
          ) : null}
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit research note' : 'New research note'} onClose={() => setModalOpen(false)} wide>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <FieldLabel htmlFor="note-title" required>Title</FieldLabel>
              <Input id="note-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="note-folder">Folder</FieldLabel>
              <Input id="note-folder" value={folder} onChange={(e) => setFolder(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="note-content">Note content (supports structured paragraphs and numbered lists)</FieldLabel>
            <div className="flex flex-wrap gap-1 mb-2">
              <Button variant="secondary" size="xsm" onClick={() => setContent((c) => `${c}\n\nHeading: `)}>Insert heading</Button>
              <Button variant="secondary" size="xsm" onClick={() => setContent((c) => `${c}\n• `)}>Bullet</Button>
              <Button variant="secondary" size="xsm" onClick={() => setContent((c) => `${c}\nKey observation: `)}>Observation</Button>
            </div>
            <TextArea id="note-content" rows={7} value={content} onChange={(e) => setContent(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="note-tags">Tags (comma separated)</FieldLabel>
              <Input id="note-tags" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="note-proj">Project</FieldLabel>
              <Select id="note-proj" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                <option value="">Unassigned</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </Select>
            </div>
          </div>
          {papers.length > 0 ? (
            <div>
              <FieldLabel>Link to papers</FieldLabel>
              <div className="max-h-28 overflow-y-auto space-y-1 p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-secondary)]">
                {papers.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 caption-2 text-[var(--text-primary)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={linkedPaperIds.includes(p.id)}
                      onChange={() => toggleId(linkedPaperIds, p.id, setLinkedPaperIds)}
                    />
                    <span className="truncate">{p.title}</span>
                  </label>
                ))}
              </div>
            </div>
          ) : null}
          {notes.filter((n) => n.id !== editing?.id).length > 0 ? (
            <div>
              <FieldLabel>Link to related notes (creates backlinks)</FieldLabel>
              <div className="max-h-28 overflow-y-auto space-y-1 p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-secondary)]">
                {notes
                  .filter((n) => n.id !== editing?.id)
                  .map((n) => (
                    <label key={n.id} className="flex items-center gap-2 caption-2 text-[var(--text-primary)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={linkedNoteIds.includes(n.id)}
                        onChange={() => toggleId(linkedNoteIds, n.id, setLinkedNoteIds)}
                      />
                      <span className="truncate">{n.title}</span>
                    </label>
                  ))}
              </div>
            </div>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">
              {editing ? 'Save changes' : 'Save note'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

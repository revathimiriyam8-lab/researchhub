import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  ChartBar,
  Compass,
  DownloadSimple,
  FileText,
  Flask,
  FolderOpen,
  GearSix,
  House,
  List,
  MagnifyingGlass,
  Moon,
  NotePencil,
  PenNib,
  Question,
  Quotes,
  SignOut,
  Sun,
  Table,
  X,
} from '@phosphor-icons/react';
import { apiRequest } from '../lib/api';
import type {
  ModuleKey,
  Paper,
  SearchHit,
  ThemeMode,
  UserProfile,
  UserSettings,
  WorkspacePayload,
} from '../types/research';
import { BrandMark, Button, Input, MetaRow, Modal, NoticeBanner } from './ui';
import { DashboardModule, ProjectsModule } from './modules/DashboardAndProjects';
import { LibraryModule, ReferencesModule } from './modules/LibraryAndReferences';
import { NotesModule, ReadingModule } from './modules/ReadingAndNotes';
import {
  LiteratureReviewModule,
  MethodologyModule,
  QuestionsModule,
} from './modules/ReviewsQuestionsMethod';
import { ExperimentsModule, TasksModule } from './modules/ExperimentsAndTasks';
import { DataWorkspaceModule, WritingWorkspaceModule } from './modules/DataAndWriting';
import { ExportCenterModule, SettingsModule } from './modules/ExportsAndSettings';

interface NavGroup {
  label: string;
  items: Array<{ key: ModuleKey; label: string; icon: React.ComponentType<{ size?: number; weight?: 'regular' }> }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: House },
      { key: 'projects', label: 'Projects', icon: FolderOpen },
    ],
  },
  {
    label: 'Literature',
    items: [
      { key: 'library', label: 'Library', icon: BookOpen },
      { key: 'references', label: 'References', icon: Quotes },
      { key: 'reading', label: 'Reading', icon: FileText },
      { key: 'notes', label: 'Notes', icon: NotePencil },
      { key: 'reviews', label: 'Literature review', icon: Table },
    ],
  },
  {
    label: 'Investigation',
    items: [
      { key: 'questions', label: 'Questions', icon: Question },
      { key: 'methodology', label: 'Methodology', icon: Compass },
      { key: 'experiments', label: 'Experiments', icon: Flask },
      { key: 'tasks', label: 'Tasks', icon: CalendarCheck },
      { key: 'data', label: 'Data workspace', icon: ChartBar },
    ],
  },
  {
    label: 'Output',
    items: [
      { key: 'writing', label: 'Writing', icon: PenNib },
      { key: 'exports', label: 'Exports', icon: DownloadSimple },
      { key: 'settings', label: 'Settings', icon: GearSix },
    ],
  },
];

interface WorkspaceShellProps {
  workspace: WorkspacePayload;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onUpdateWorkspace: (next: WorkspacePayload) => void;
  onLogout: () => Promise<void>;
}

export function WorkspaceShell({
  workspace,
  theme,
  onToggleTheme,
  onUpdateWorkspace,
  onLogout,
}: WorkspaceShellProps) {
  const [activeModule, setActiveModule] = useState<ModuleKey>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [toastError, setToastError] = useState('');

  // Global full-text search
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);

  const refreshWorkspace = async () => {
    const next = await apiRequest<WorkspacePayload>('/api/workspace');
    onUpdateWorkspace(next);
  };

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!searchOpen || !trimmed) {
      setSearchResults([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await apiRequest<{ results: SearchHit[] }>(
          `/api/search?q=${encodeURIComponent(trimmed)}`
        );
        setSearchResults(res.results);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  const crudSave = async <T,>(slug: string, data: Partial<T>, id?: string) => {
    setToastError('');
    try {
      if (id) {
        await apiRequest(`/api/${slug}/${id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
      } else {
        await apiRequest(`/api/${slug}`, {
          method: 'POST',
          body: JSON.stringify(data),
        });
      }
      await refreshWorkspace();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save record.';
      setToastError(msg);
      throw err;
    }
  };

  const crudDelete = async (slug: string, id: string) => {
    setToastError('');
    try {
      await apiRequest(`/api/${slug}/${id}`, { method: 'DELETE' });
      await refreshWorkspace();
    } catch (err) {
      setToastError(err instanceof Error ? err.message : 'Unable to delete record.');
    }
  };

  const handleLoadTemplates = async () => {
    setLoadingTemplates(true);
    setToastError('');
    try {
      const res = await apiRequest<{ workspace: WorkspacePayload }>('/api/templates/load', {
        method: 'POST',
      });
      onUpdateWorkspace(res.workspace);
    } catch (err) {
      setToastError(err instanceof Error ? err.message : 'Unable to load starter templates.');
    } finally {
      setLoadingTemplates(false);
    }
  };

  const handleAddToReading = async (paper: Paper) => {
    await crudSave('reading', {
      paperId: paper.id,
      projectId: paper.projectId,
      listName: 'Literature Queue',
      status: 'unread',
      progress: 0,
      summary: '',
      keyTakeaways: [],
      annotations: [],
      priority: 'medium',
    });
  };

  const handleCreateBackup = async () => {
    await apiRequest('/api/backups', { method: 'POST' });
    await refreshWorkspace();
  };

  const handleUpdateProfile = async (profile: Partial<UserProfile>) => {
    await apiRequest('/api/settings/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
    await refreshWorkspace();
  };

  const handleUpdatePreferences = async (prefs: Partial<UserSettings>) => {
    await apiRequest('/api/settings/preferences', {
      method: 'PUT',
      body: JSON.stringify({
        citationStyle: prefs.citationStyle || workspace.settings.citationStyle,
        theme: prefs.theme || workspace.settings.theme,
        compactTables: prefs.compactTables ?? workspace.settings.compactTables,
        autoBackupOnExport: prefs.autoBackupOnExport ?? workspace.settings.autoBackupOnExport,
        defaultProjectId: prefs.defaultProjectId ?? workspace.settings.defaultProjectId,
      }),
    });
    await refreshWorkspace();
  };

  const currentLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.key === activeModule)?.label || 'Dashboard';

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => {
            setActiveModule('dashboard');
            setSidebarOpen(false);
          }}
          className="inline-flex items-center gap-2 title-3 text-[var(--text-primary)] cursor-pointer whitespace-nowrap shrink-0"
        >
          <BrandMark size={24} />
          <span>ResearchHub</span>
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-primary-hover)] cursor-pointer"
        >
          <X size={18} weight="regular" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Workspace modules">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-2 mb-1.5 caption-5 text-[var(--text-tertiary)]">{group.label}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      setActiveModule(item.key);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg body-5 motion-surface cursor-pointer text-left ${
                      active
                        ? 'bg-[var(--surface-primary-selected)] text-[var(--text-brand)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-primary-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon size={17} weight="regular" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-[var(--border-subtle)] space-y-2">
        <div className="px-1">
          <p className="title-5 text-[var(--text-primary)] truncate">{workspace.user.name}</p>
          <p className="caption-5 text-[var(--text-tertiary)] truncate">{workspace.user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="xsm" className="flex-1" onClick={onToggleTheme}>
            {theme === 'dark' ? <Sun size={14} weight="regular" /> : <Moon size={14} weight="regular" />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </Button>
          <Button variant="tertiary" size="xsm" onClick={onLogout}>
            <SignOut size={14} weight="regular" />
            <span>Sign out</span>
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--text-primary)] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-[var(--surface-primary)] border-r border-[var(--border-primary)] no-print">
        {navContent}
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-72 max-w-[85vw] bg-[var(--surface-primary)] border-r border-[var(--border-primary)] h-full">
            {navContent}
          </div>
          <button
            type="button"
            aria-label="Close overlay"
            className="flex-1 bg-black/40 cursor-pointer"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      ) : null}

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-14 px-4 md:px-8 flex items-center justify-between gap-4 bg-[var(--surface-nav)] backdrop-blur-md border-b border-[var(--border-primary)] no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg text-[var(--text-primary)] hover:bg-[var(--surface-primary-hover)] cursor-pointer"
            >
              <List size={20} weight="regular" />
            </button>
            <span className="title-4 text-[var(--text-primary)] truncate">
              ResearchHub / {currentLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button variant="secondary" size="sm" onClick={() => setSearchOpen(true)}>
              <MagnifyingGlass size={15} weight="regular" />
              <span className="hidden sm:inline">Search archive</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 py-8 min-w-0">
          {toastError ? (
            <div className="mb-6 no-print">
              <NoticeBanner tone="error" message={toastError} onDismiss={() => setToastError('')} />
            </div>
          ) : null}

          {activeModule === 'dashboard' ? (
            <DashboardModule
              workspace={workspace}
              onNavigate={setActiveModule}
              onLoadTemplates={handleLoadTemplates}
              loadingTemplates={loadingTemplates}
            />
          ) : activeModule === 'projects' ? (
            <ProjectsModule
              projects={workspace.projects}
              onSave={(data, id) => crudSave('projects', data, id)}
              onDelete={(id) => crudDelete('projects', id)}
            />
          ) : activeModule === 'library' ? (
            <LibraryModule
              papers={workspace.papers}
              projects={workspace.projects}
              onSave={(data, id) => crudSave('papers', data, id)}
              onDelete={(id) => crudDelete('papers', id)}
              onAddToReading={handleAddToReading}
            />
          ) : activeModule === 'references' ? (
            <ReferencesModule
              references={workspace.references}
              projects={workspace.projects}
              defaultStyle={workspace.settings.citationStyle}
              onSave={(data, id) => crudSave('references', data, id)}
              onDelete={(id) => crudDelete('references', id)}
              onRefreshWorkspace={refreshWorkspace}
            />
          ) : activeModule === 'reading' ? (
            <ReadingModule
              readingItems={workspace.readingItems}
              papers={workspace.papers}
              projects={workspace.projects}
              onSave={(data, id) => crudSave('reading', data, id)}
              onDelete={(id) => crudDelete('reading', id)}
            />
          ) : activeModule === 'notes' ? (
            <NotesModule
              notes={workspace.notes}
              papers={workspace.papers}
              projects={workspace.projects}
              onSave={(data, id) => crudSave('notes', data, id)}
              onDelete={(id) => crudDelete('notes', id)}
            />
          ) : activeModule === 'reviews' ? (
            <LiteratureReviewModule
              reviews={workspace.reviews}
              papers={workspace.papers}
              projects={workspace.projects}
              onSave={(data, id) => crudSave('reviews', data, id)}
              onDelete={(id) => crudDelete('reviews', id)}
            />
          ) : activeModule === 'questions' ? (
            <QuestionsModule
              questions={workspace.questions}
              projects={workspace.projects}
              onSave={(data, id) => crudSave('questions', data, id)}
              onDelete={(id) => crudDelete('questions', id)}
            />
          ) : activeModule === 'methodology' ? (
            <MethodologyModule
              methodologies={workspace.methodologies}
              projects={workspace.projects}
              onSave={(data, id) => crudSave('methodologies', data, id)}
              onDelete={(id) => crudDelete('methodologies', id)}
            />
          ) : activeModule === 'experiments' ? (
            <ExperimentsModule
              experiments={workspace.experiments}
              projects={workspace.projects}
              methodologies={workspace.methodologies}
              onSave={(data, id) => crudSave('experiments', data, id)}
              onDelete={(id) => crudDelete('experiments', id)}
              onRefreshWorkspace={refreshWorkspace}
            />
          ) : activeModule === 'tasks' ? (
            <TasksModule
              tasks={workspace.tasks}
              projects={workspace.projects}
              onSave={(data, id) => crudSave('tasks', data, id)}
              onDelete={(id) => crudDelete('tasks', id)}
            />
          ) : activeModule === 'data' ? (
            <DataWorkspaceModule
              datasets={workspace.datasets}
              projects={workspace.projects}
              onRefreshWorkspace={refreshWorkspace}
            />
          ) : activeModule === 'writing' ? (
            <WritingWorkspaceModule
              sections={workspace.writingSections}
              projects={workspace.projects}
              references={workspace.references}
              onSave={(data, id) => crudSave('writing', data, id)}
              onDelete={(id) => crudDelete('writing', id)}
            />
          ) : activeModule === 'exports' ? (
            <ExportCenterModule workspace={workspace} onCreateBackup={handleCreateBackup} />
          ) : (
            <SettingsModule
              user={workspace.user}
              settings={workspace.settings}
              backups={workspace.backups}
              onUpdateProfile={handleUpdateProfile}
              onUpdatePreferences={handleUpdatePreferences}
              onCreateBackup={handleCreateBackup}
            />
          )}
        </main>
      </div>

      {/* Global full-text search modal */}
      <Modal open={searchOpen} title="Search your research archive" onClose={() => setSearchOpen(false)} wide>
        <div className="space-y-4">
          <Input
            type="search"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search across titles, abstracts, notes, citations, experiments, and drafts"
          />
          {searching ? (
            <p className="caption-2 text-[var(--text-tertiary)]">Searching local JSON records...</p>
          ) : searchQuery.trim() && searchResults.length === 0 ? (
            <p className="body-6 text-[var(--text-secondary)]">No matching records found.</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] max-h-96 overflow-y-auto">
              {searchResults.map((hit) => (
                <button
                  key={`${hit.module}-${hit.id}`}
                  type="button"
                  onClick={() => {
                    setActiveModule(hit.module as ModuleKey);
                    setSearchOpen(false);
                  }}
                  className="w-full text-left py-3 px-2 rounded-lg hover:bg-[var(--surface-primary-hover)] cursor-pointer motion-surface"
                >
                  <p className="title-4 text-[var(--text-primary)]">{hit.title}</p>
                  <p className="caption-2 text-[var(--text-secondary)] line-clamp-2 mt-0.5">{hit.snippet}</p>
                  <MetaRow items={[hit.meta]} className="mt-1" />
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

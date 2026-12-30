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

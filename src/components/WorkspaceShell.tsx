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

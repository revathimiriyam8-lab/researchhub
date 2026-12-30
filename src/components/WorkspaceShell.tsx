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

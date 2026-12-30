import React, { useEffect, useState } from 'react';
import { apiRequest, setMemoryToken } from './lib/api';
import type { ThemeMode, WorkspacePayload } from './types/research';
import { AuthView } from './components/AuthViews';
import { LandingPage } from './components/LandingPage';
import { WorkspaceShell } from './components/WorkspaceShell';
import { BrandMark, Button, Modal, WorkspaceSkeleton } from './components/ui';

type ViewState = 'landing' | 'login' | 'register' | 'workspace' | 'not_found';

export default function App() {
  const [view, setView] = useState<ViewState>('landing');
  const [booting, setBooting] = useState(true);
  const [workspace, setWorkspace] = useState<WorkspacePayload | null>(null);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      try {
        const res = await apiRequest<{
          authenticated: boolean;
          workspace?: WorkspacePayload;
        }>('/api/auth/me');
        if (!active) return;
        if (res.authenticated && res.workspace) {
          setWorkspace(res.workspace);
          setTheme(res.workspace.settings.theme || 'light');
          setView('workspace');
        }
      } catch {
        // remain on landing
      } finally {
        if (active) setBooting(false);
      }
    };
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleTheme = async () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (workspace) {
      const updated = {
        ...workspace,
        settings: { ...workspace.settings, theme: next },
      };
      setWorkspace(updated);
      try {
        await apiRequest('/api/settings/preferences', {
          method: 'PUT',
          body: JSON.stringify({
            citationStyle: updated.settings.citationStyle,
            theme: next,
            compactTables: updated.settings.compactTables,
            autoBackupOnExport: updated.settings.autoBackupOnExport,
            defaultProjectId: updated.settings.defaultProjectId,
          }),
        });
      } catch {
        // visual theme already toggled
      }
    }
  };

  const handleAuthSuccess = (ws: WorkspacePayload) => {
    setWorkspace(ws);
    setTheme(ws.settings.theme || 'light');
    setView('workspace');
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // clear local session regardless
    }
    setMemoryToken(null);
    setWorkspace(null);
    setView('landing');
  };

  if (booting) {
    return (
      <div className="min-h-screen bg-[var(--surface-canvas)] p-8 max-w-5xl mx-auto">
        <WorkspaceSkeleton />
      </div>
    );
  }

  return (
    <>
      {view === 'workspace' && workspace ? (
        <WorkspaceShell
          workspace={workspace}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onUpdateWorkspace={(next) => {
            setWorkspace(next);
            if (next.settings.theme && next.settings.theme !== theme) {
              setTheme(next.settings.theme);
            }
          }}
          onLogout={handleLogout}
        />

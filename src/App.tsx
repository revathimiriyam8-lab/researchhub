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
      ) : view === 'login' || view === 'register' ? (
        <AuthView
          mode={view}
          onSwitchMode={(next) => setView(next)}
          onBack={() => setView('landing')}
          onSuccess={handleAuthSuccess}
        />
      ) : view === 'not_found' ? (
        <div className="min-h-screen bg-[var(--surface-canvas)] flex flex-col items-center justify-center px-6 text-center gap-4">
          <BrandMark size={40} />
          <h1 className="heading-3 text-[var(--text-primary)]">Page not found</h1>
          <p className="body-3 text-[var(--text-secondary)] max-w-md">
            The requested view is unavailable. Return to the ResearchHub landing page to continue.
          </p>
          <Button variant="primary" size="md" onClick={() => setView('landing')}>
            Return home
          </Button>
        </div>
      ) : (
        <LandingPage
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenAuth={(mode) => setView(mode)}
          onOpenLegal={(doc) => setLegalDoc(doc)}
        />
      )}

      <Modal
        open={legalDoc !== null}
        title={legalDoc === 'privacy' ? 'Privacy policy' : 'Terms of use'}
        onClose={() => setLegalDoc(null)}
      >
        <div className="space-y-3 body-6 text-[var(--text-secondary)]">
          {legalDoc === 'privacy' ? (
            <>
              <p>
                ResearchHub stores account profiles, hashed passwords, research records, and uploaded files locally on the host running this application. No data is transmitted to external analytics providers, AI services, or citation verification APIs.
              </p>
              <p>
                You can export your complete archive as JSON, CSV, BibTeX, or RIS from the Export Center at any time.
              </p>
            </>
          ) : (
            <>
              <p>
                ResearchHub is designed as a personal, offline organization tool for research records. Bibliographic entries entered manually or imported from BibTeX and RIS files remain locally unverified unless checked directly by you against authoritative sources.
              </p>
              <p>
                Keep regular backup snapshots of your local data directory when working on long term manuscripts.
              </p>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}

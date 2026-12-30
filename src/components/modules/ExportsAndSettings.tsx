import React, { useState } from 'react';
import { DownloadSimple, Printer, Archive } from '@phosphor-icons/react';
import { apiRequest, downloadExportFile } from '../../lib/api';
import { formatCitation } from '../../lib/citations';
import type {
  CitationStyle,
  ThemeMode,
  UserProfile,
  UserSettings,
  WorkspacePayload,
} from '../../types/research';
import {
  Button,
  FieldLabel,
  Input,
  MetaRow,
  NoticeBanner,
  Select,
  Surface,
  TextArea,
} from '../ui';

export function ExportCenterModule({
  workspace,
  onCreateBackup,
}: {
  workspace: WorkspacePayload;
  onCreateBackup: () => Promise<void>;
}) {
  const [reportView, setReportView] = useState<'none' | 'project' | 'bibliography' | 'reading'>('none');
  const [bibStyle, setBibStyle] = useState<CitationStyle>(workspace.settings.citationStyle);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const triggerDownload = async (url: string, filename: string) => {
    setErrorMsg('');
    try {
      await downloadExportFile(url, filename);
      setNotice(`Downloaded ${filename}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Download failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="heading-4 text-[var(--text-primary)]">Export center</h1>
        <p className="body-6 text-[var(--text-secondary)] mt-1">
          Download portable JSON, CSV, BibTeX, and RIS files or print formatted research summaries.
        </p>
      </div>

      {notice ? <div className="no-print"><NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} /></div> : null}
      {errorMsg ? <div className="no-print"><NoticeBanner tone="error" message={errorMsg} onDismiss={() => setErrorMsg('')} /></div> : null}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 no-print">
        <Surface className="p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="title-2 text-[var(--text-primary)]">Complete JSON archive</h2>
            <p className="body-6 text-[var(--text-secondary)] mt-2">
              Export all projects, papers, references, notes, reviews, experiments, tasks, and drafts in one readable JSON file.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => triggerDownload('/api/export/json', 'researchhub_export.json')}>
            <DownloadSimple size={16} weight="regular" />
            <span>Download JSON</span>
          </Button>
        </Surface>

        <Surface className="p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="title-2 text-[var(--text-primary)]">Bibliography files</h2>
            <p className="body-6 text-[var(--text-secondary)] mt-2">
              Export your {workspace.references.length} stored reference record(s) in standard BibTeX or RIS format.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => triggerDownload('/api/export/bibtex', 'researchhub_references.bib')}>
              BibTeX (.bib)
            </Button>
            <Button variant="secondary" size="sm" onClick={() => triggerDownload('/api/export/ris', 'researchhub_references.ris')}>
              RIS (.ris)
            </Button>
          </div>
        </Surface>

        <Surface className="p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="title-2 text-[var(--text-primary)]">Spreadsheet CSV exports</h2>
            <p className="body-6 text-[var(--text-secondary)] mt-2">
              Download structured tables for spreadsheet review or external plotting tools.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['projects', 'papers', 'references', 'notes', 'tasks', 'experiments'] as const).map((k) => (
              <Button
                key={k}
                variant="secondary"
                size="xsm"
                onClick={() => triggerDownload(`/api/export/csv/${k}`, `researchhub_${k}.csv`)}
                className="capitalize"
              >
                {k}
              </Button>
            ))}
          </div>
        </Surface>
      </div>

      <Surface className="p-6 space-y-4 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="heading-6 text-[var(--text-primary)]">Printable reports and summaries</h2>
            <p className="caption-2 text-[var(--text-secondary)] mt-1">
              Preview formatted output below, then click Print report to save as PDF.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant={reportView === 'project' ? 'primary' : 'secondary'} size="sm" onClick={() => setReportView('project')}>
              Project summary
            </Button>
            <Button variant={reportView === 'bibliography' ? 'primary' : 'secondary'} size="sm" onClick={() => setReportView('bibliography')}>
              Bibliography
            </Button>
            <Button variant={reportView === 'reading' ? 'primary' : 'secondary'} size="sm" onClick={() => setReportView('reading')}>
              Reading notes
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                await onCreateBackup();
                setNotice('Saved a new dated local JSON snapshot backup.');
              }}
            >
              <Archive size={16} weight="regular" />
              <span>Create backup</span>
            </Button>
          </div>
        </div>
      </Surface>

      {reportView !== 'none' ? (
        <Surface className="p-8 space-y-6 print-container">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-primary)] pb-4">
            <div>
              <h2 className="heading-5 text-[var(--text-primary)]">
                {reportView === 'project'
                  ? 'ResearchHub project summary report'
                  : reportView === 'bibliography'
                    ? `Formatted bibliography (${bibStyle.toUpperCase()})`
                    : 'Reading summaries and annotations'}
              </h2>
              <MetaRow items={[workspace.user.name, new Date().toLocaleDateString(), 'Offline local archive']} />
            </div>
            <div className="flex items-center gap-2 no-print">
              {reportView === 'bibliography' ? (
                <Select value={bibStyle} onChange={(e) => setBibStyle(e.target.value as CitationStyle)} className="w-32">
                  <option value="apa">APA</option>
                  <option value="mla">MLA</option>
                  <option value="chicago">Chicago</option>
                  <option value="ieee">IEEE</option>
                  <option value="harvard">Harvard</option>
                  <option value="bibtex">BibTeX</option>
                </Select>
              ) : null}
              <Button variant="primary" size="sm" onClick={() => window.print()}>
                <Printer size={16} weight="regular" />
                <span>Print report</span>
              </Button>
            </div>
          </div>

          {reportView === 'project' ? (
            <div className="space-y-6">
              {workspace.projects.length === 0 ? (
                <p className="body-6 text-[var(--text-secondary)]">No projects stored yet.</p>
              ) : (
                workspace.projects.map((p) => (
                  <div key={p.id} className="space-y-2 pb-4 border-b border-[var(--border-subtle)]">
                    <h3 className="title-1 text-[var(--text-primary)]">{p.title}</h3>
                    <MetaRow items={[p.topic, p.status, p.deadline ? `Deadline ${p.deadline}` : 'No deadline']} />
                    <p className="body-6 text-[var(--text-secondary)]">{p.description}</p>
                    {p.objectives.length > 0 ? (
                      <ul className="list-disc pl-5 body-6 text-[var(--text-primary)]">
                        {p.objectives.map((o, i) => <li key={i}>{o}</li>)}
                      </ul>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          ) : reportView === 'bibliography' ? (
            <div className="space-y-4">
              {workspace.references.length === 0 ? (
                <p className="body-6 text-[var(--text-secondary)]">No references saved yet.</p>
              ) : (
                workspace.references.map((r) => (
                  <p key={r.id} className={`${bibStyle === 'bibtex' ? 'font-mono-data text-xs whitespace-pre-wrap' : 'body-6'} text-[var(--text-primary)]`}>
                    {formatCitation(r, bibStyle)}
                  </p>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {workspace.readingItems.length === 0 ? (
                <p className="body-6 text-[var(--text-secondary)]">No reading summaries stored yet.</p>
              ) : (
                workspace.readingItems.map((item) => {
                  const paper = workspace.papers.find((p) => p.id === item.paperId);
                  return (
                    <div key={item.id} className="space-y-2 pb-4 border-b border-[var(--border-subtle)]">
                      <h3 className="title-2 text-[var(--text-primary)]">{paper?.title || item.listName}</h3>
                      <MetaRow items={[item.status.replace('_', ' '), `${item.progress}%`]} />
                      <p className="body-6 text-[var(--text-primary)]">{item.summary || 'No summary recorded.'}</p>
                      {item.annotations.map((ann) => (
                        <div key={ann.id} className="pl-4 caption-2 text-[var(--text-secondary)]">
                          <span>{ann.pageOrSection}: </span>
                          <span>{ann.quote} {ann.comment}</span>
                        </div>
                      ))}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </Surface>
      ) : null}
    </div>
  );
}

export function SettingsModule({
  user,
  settings,
  backups,
  onUpdateProfile,
  onUpdatePreferences,
  onCreateBackup,
}: {
  user: UserProfile;
  settings: UserSettings;
  backups: WorkspacePayload['backups'];
  onUpdateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  onUpdatePreferences: (prefs: Partial<UserSettings>) => Promise<void>;
  onCreateBackup: () => Promise<void>;
}) {
  const [name, setName] = useState(user.name);
  const [institution, setInstitution] = useState(user.institution);
  const [discipline, setDiscipline] = useState(user.discipline);
  const [bio, setBio] = useState(user.bio);
  const [citationStyle, setCitationStyle] = useState<CitationStyle>(settings.citationStyle);
  const [theme, setTheme] = useState<ThemeMode>(settings.theme);
  const [autoBackup, setAutoBackup] = useState(settings.autoBackupOnExport);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await onUpdateProfile({ name, institution, discipline, bio });
      setNotice('Researcher profile updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    }
  };

  const savePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await onUpdatePreferences({ citationStyle, theme, autoBackupOnExport: autoBackup });
      setNotice('Workspace preferences saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save preferences.');
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (newPassword.length < 8) {
      setErrorMsg('New password must contain at least 8 characters.');
      return;
    }
    try {
      await apiRequest('/api/settings/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setNotice('Account password updated securely.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Password update failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-4 text-[var(--text-primary)]">Settings</h1>
        <p className="body-6 text-[var(--text-secondary)] mt-1">
          Manage your profile, default citation style, theme, password, and JSON snapshots.
        </p>
      </div>

      {notice ? <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} /> : null}
      {errorMsg ? <NoticeBanner tone="error" message={errorMsg} onDismiss={() => setErrorMsg('')} /> : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Surface className="p-6">
          <h2 className="heading-6 text-[var(--text-primary)] mb-4">Researcher profile</h2>
          <form onSubmit={saveProfile} className="space-y-4">
            <div>
              <FieldLabel htmlFor="set-name" required>Full name</FieldLabel>
              <Input id="set-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="set-email">Email</FieldLabel>
              <Input id="set-email" value={user.email} disabled />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="set-inst">Institution</FieldLabel>
                <Input id="set-inst" value={institution} onChange={(e) => setInstitution(e.target.value)} />
              </div>
              <div>
                <FieldLabel htmlFor="set-disc">Discipline</FieldLabel>
                <Input id="set-disc" value={discipline} onChange={(e) => setDiscipline(e.target.value)} />
              </div>
            </div>
            <div>
              <FieldLabel htmlFor="set-bio">Short bio</FieldLabel>
              <TextArea id="set-bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>
            <Button type="submit" variant="primary" size="sm">Save profile</Button>
          </form>
        </Surface>

        <div className="space-y-6">
          <Surface className="p-6">
            <h2 className="heading-6 text-[var(--text-primary)] mb-4">Preferences</h2>
            <form onSubmit={savePrefs} className="space-y-4">
              <div>
                <FieldLabel htmlFor="set-cite">Default citation style</FieldLabel>
                <Select id="set-cite" value={citationStyle} onChange={(e) => setCitationStyle(e.target.value as CitationStyle)}>
                  <option value="apa">APA</option>
                  <option value="mla">MLA</option>
                  <option value="chicago">Chicago</option>
                  <option value="ieee">IEEE</option>
                  <option value="harvard">Harvard</option>
                  <option value="bibtex">BibTeX</option>
                </Select>
              </div>
              <div>
                <FieldLabel htmlFor="set-theme">Workspace theme</FieldLabel>
                <Select id="set-theme" value={theme} onChange={(e) => setTheme(e.target.value as ThemeMode)}>
                  <option value="light">Warm paper (light)</option>
                  <option value="dark">Charcoal study (dark)</option>
                </Select>
              </div>
              <label className="flex items-center gap-2 body-6 text-[var(--text-primary)] cursor-pointer">
                <input type="checkbox" checked={autoBackup} onChange={(e) => setAutoBackup(e.target.checked)} />
                <span>Create local snapshot automatically on JSON export</span>
              </label>
              <Button type="submit" variant="primary" size="sm">Save preferences</Button>
            </form>
          </Surface>

          <Surface className="p-6">
            <h2 className="heading-6 text-[var(--text-primary)] mb-4">Change password</h2>
            <form onSubmit={changePassword} className="space-y-3">
              <div>
                <FieldLabel htmlFor="set-cur-pw">Current password</FieldLabel>
                <Input id="set-cur-pw" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
              </div>
              <div>
                <FieldLabel htmlFor="set-new-pw">New password (minimum 8 characters)</FieldLabel>
                <Input id="set-new-pw" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
              <Button type="submit" variant="secondary" size="sm">Update password</Button>
            </form>
          </Surface>
        </div>
      </div>

      <Surface className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="heading-6 text-[var(--text-primary)]">Local JSON backups</h2>
            <p className="caption-2 text-[var(--text-secondary)]">
              Up to 12 timestamped snapshots are retained in local storage.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={async () => {
              await onCreateBackup();
              setNotice('Backup snapshot saved locally.');
            }}
          >
            Create snapshot
          </Button>
        </div>
        {backups.length === 0 ? (
          <p className="body-6 text-[var(--text-secondary)]">No snapshots created yet.</p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {backups.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono-data text-xs text-[var(--text-primary)]">{b.filename}</p>
                  <MetaRow items={[new Date(b.createdAt).toLocaleString(), `${Math.max(1, Math.round(b.size / 1024))} KB`]} />
                </div>
                <Button
                  variant="secondary"
                  size="xsm"
                  onClick={() => downloadExportFile(`/api/backups/${encodeURIComponent(b.filename)}`, b.filename)}
                >
                  Download
                </Button>
              </div>
            ))}
          </div>
        )}
      </Surface>
    </div>
  );
}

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

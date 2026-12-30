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

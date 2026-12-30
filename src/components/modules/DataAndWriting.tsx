import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, Trash, UploadSimple } from '@phosphor-icons/react';
import { apiRequest } from '../../lib/api';
import type {
  DatasetRecord,
  Project,
  ReferenceRecord,
  WritingSection,
} from '../../types/research';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  MetaRow,
  Modal,
  NoticeBanner,
  Select,
  Surface,
  TextArea,
} from '../ui';

export function DataWorkspaceModule({
  datasets,
  projects,
  onRefreshWorkspace,
}: {
  datasets: DatasetRecord[];
  projects: Project[];
  onRefreshWorkspace: () => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState(datasets[0]?.id || '');
  const [chartType, setChartType] = useState<'bar' | 'line' | 'scatter'>('bar');
  const [xCol, setXCol] = useState('');
  const [yCol, setYCol] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [fileName, setFileName] = useState('');
  const [csvContent, setCsvContent] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');
  const [uploading, setUploading] = useState(false);

  const active = datasets.find((d) => d.id === selectedId) || datasets[0] || null;
  const numericCols = active ? active.stats.filter((s) => s.type === 'numeric').map((s) => s.name) : [];
  const effectiveX = xCol && active?.columns.includes(xCol) ? xCol : active?.columns[0] || '';
  const effectiveY = yCol && numericCols.includes(yCol) ? yCol : numericCols[0] || '';

  const handleFilePick = (file: File) => {
    setFileName(file.name);
    if (!name) setName(file.name.replace(/\.csv$/i, ''));
    const reader = new FileReader();
    reader.onload = () => setCsvContent(String(reader.result || ''));
    reader.readAsText(file);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !csvContent.trim()) {
      setErrorMsg('Provide a dataset name and select or paste a CSV file.');
      return;
    }
    setUploading(true);
    try {
      const res = await apiRequest<{ item: DatasetRecord }>('/api/datasets/upload', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          projectId,
          fileName: fileName || 'dataset.csv',
          csvContent,
        }),
      });
      await onRefreshWorkspace();
      setSelectedId(res.item.id);
      setUploadOpen(false);
      setName('');
      setDescription('');
      setFileName('');
      setCsvContent('');
      setNotice('CSV dataset saved and profiled locally.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const deleteDataset = async (id: string) => {
    await apiRequest(`/api/datasets/${id}`, { method: 'DELETE' });
    await onRefreshWorkspace();
    setNotice('Dataset removed from local storage.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Data workspace</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Upload local CSV files, inspect column statistics, and generate simple charts offline.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => { setProjectId(projects[0]?.id || ''); setErrorMsg(''); setUploadOpen(true); }}>
          <UploadSimple size={16} weight="regular" />
          <span>Upload CSV</span>
        </Button>
      </div>

      {notice ? <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} /> : null}

      {datasets.length === 0 ? (
        <EmptyState
          title="No CSV datasets uploaded"
          description="Upload a local CSV file to calculate descriptive statistics and inspect bar, line, or scatter plots."
          actionLabel="Upload CSV file"
          onAction={() => setUploadOpen(true)}
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {datasets.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => { setSelectedId(d.id); setXCol(''); setYCol(''); }}
                className={`button-sm px-3 py-2 rounded-lg cursor-pointer motion-surface ${
                  active?.id === d.id
                    ? 'bg-[var(--action-primary)] text-[#faf8f4]'
                    : 'bg-[var(--surface-primary)] border border-[var(--border-primary)] text-[var(--text-primary)]'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>

          {active ? (
            <>
              <Surface className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="heading-5 text-[var(--text-primary)]">{active.name}</h2>
                    <MetaRow items={[active.originalFileName, `${active.rowCount} rows`, `${active.columns.length} columns`]} />
                    {active.description ? (
                      <p className="body-6 text-[var(--text-secondary)] mt-2">{active.description}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteDataset(active.id)}
                    aria-label="Delete dataset"
                    className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error)] cursor-pointer"
                  >
                    <Trash size={16} weight="regular" />
                  </button>
                </div>

                <div className="overflow-x-auto">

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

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
                  <table className="w-full text-left border-collapse font-mono-data text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-primary)] text-[var(--text-tertiary)]">
                        <th className="py-2 pr-4 font-sans">Column</th>
                        <th className="py-2 pr-4 font-sans">Type</th>
                        <th className="py-2 pr-4 text-right">Unique</th>
                        <th className="py-2 pr-4 text-right">Missing</th>
                        <th className="py-2 pr-4 text-right">Mean</th>
                        <th className="py-2 pr-4 text-right">Median</th>
                        <th className="py-2 pr-4 text-right">Min</th>
                        <th className="py-2 pr-4 text-right">Max</th>
                        <th className="py-2 text-right">Std Dev</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-primary)]">
                      {active.stats.map((st) => (
                        <tr key={st.name}>
                          <td className="py-2.5 pr-4 font-sans font-medium">{st.name}</td>
                          <td className="py-2.5 pr-4 font-sans text-[var(--text-secondary)]">{st.type}</td>
                          <td className="py-2.5 pr-4 text-right">{st.unique}</td>
                          <td className="py-2.5 pr-4 text-right">{st.missing}</td>
                          <td className="py-2.5 pr-4 text-right">{st.mean ?? '—'}</td>
                          <td className="py-2.5 pr-4 text-right">{st.median ?? '—'}</td>
                          <td className="py-2.5 pr-4 text-right">{st.min ?? '—'}</td>
                          <td className="py-2.5 pr-4 text-right">{st.max ?? '—'}</td>
                          <td className="py-2.5 text-right">{st.stdDev ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Surface>

              {numericCols.length > 0 ? (
                <Surface className="p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h3 className="heading-6 text-[var(--text-primary)]">Local chart explorer</h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <Select value={chartType} onChange={(e) => setChartType(e.target.value as 'bar' | 'line' | 'scatter')} className="w-32">
                        <option value="bar">Bar chart</option>
                        <option value="line">Line chart</option>
                        <option value="scatter">Scatter plot</option>
                      </Select>
                      <Select value={effectiveX} onChange={(e) => setXCol(e.target.value)} className="w-40">
                        {active.columns.map((c) => <option key={c} value={c}>X: {c}</option>)}
                      </Select>
                      <Select value={effectiveY} onChange={(e) => setYCol(e.target.value)} className="w-40">
                        {numericCols.map((c) => <option key={c} value={c}>Y: {c}</option>)}
                      </Select>
                    </div>
                  </div>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      {chartType === 'bar' ? (
                        <BarChart data={active.previewRows.slice(0, 40)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                          <XAxis dataKey={effectiveX} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                          <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                          <Tooltip />
                          <Bar dataKey={effectiveY} fill="#49384F" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      ) : chartType === 'line' ? (
                        <LineChart data={active.previewRows.slice(0, 60)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                          <XAxis dataKey={effectiveX} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                          <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                          <Tooltip />
                          <Line type="monotone" dataKey={effectiveY} stroke="#B78A50" strokeWidth={2} dot={{ fill: '#49384F' }} />
                        </LineChart>
                      ) : (
                        <ScatterChart>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                          <XAxis type="number" dataKey={effectiveX} name={effectiveX} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                          <YAxis type="number" dataKey={effectiveY} name={effectiveY} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                          <Tooltip />
                          <Scatter data={active.previewRows.slice(0, 120)} fill="#49384F" />
                        </ScatterChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                </Surface>
              ) : null}

              <Surface className="p-6 space-y-3">
                <h3 className="heading-6 text-[var(--text-primary)]">Data preview (first 12 rows)</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse font-mono-data text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-primary)] text-[var(--text-tertiary)]">
                        {active.columns.map((c) => <th key={c} className="py-2 pr-4 font-sans">{c}</th>)}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-primary)]">
                      {active.previewRows.slice(0, 12).map((row, idx) => (
                        <tr key={idx}>
                          {active.columns.map((c) => <td key={c} className="py-2 pr-4">{String(row[c] ?? '')}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Surface>
            </>
          ) : null}
        </div>
      )}

      <Modal open={uploadOpen} title="Upload CSV dataset" onClose={() => setUploadOpen(false)} wide>
        <form onSubmit={handleUpload} className="space-y-4">
          {errorMsg ? <NoticeBanner tone="error" message={errorMsg} /> : null}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="ds-name" required>Dataset name</FieldLabel>
              <Input id="ds-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ds-file">Select CSV file</FieldLabel>
              <input
                id="ds-file"
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFilePick(f);
                }}
                className="block w-full body-6 text-[var(--text-secondary)] mt-1"
              />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="ds-desc">Description</FieldLabel>
            <Input id="ds-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="ds-csv">Or paste CSV rows directly</FieldLabel>
            <TextArea id="ds-csv" rows={6} className="font-mono-data text-xs" value={csvContent} onChange={(e) => setCsvContent(e.target.value)} placeholder="trial,value_a,value_b&#10;1,12.4,19.1&#10;2,14.8,21.0" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setUploadOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={uploading}>
              {uploading ? 'Saving' : 'Upload and profile'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function WritingWorkspaceModule({
  sections,
  projects,
  references,
  onSave,
  onDelete,
}: {
  sections: WritingSection[];
  projects: Project[];
  references: ReferenceRecord[];
  onSave: (data: Partial<WritingSection>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const ordered = useMemo(() => [...sections].sort((a, b) => a.order - b.order), [sections]);
  const [selectedId, setSelectedId] = useState(ordered[0]?.id || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [documentTitle, setDocumentTitle] = useState('Research Manuscript');
  const [sectionTitle, setSectionTitle] = useState('');
  const [outline, setOutline] = useState('');
  const [targetWords, setTargetWords] = useState(500);

  const active = ordered.find((s) => s.id === selectedId) || ordered[0] || null;
  const wordCount = (text: string) => text.trim() ? text.trim().split(/\s+/).length : 0;
  const totalWords = ordered.reduce((acc, s) => acc + wordCount(s.content), 0);
  const totalTarget = ordered.reduce((acc, s) => acc + (s.targetWords || 0), 0);

  const submitNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sectionTitle.trim()) return;
    await onSave({
      documentTitle: documentTitle.trim() || 'Research Manuscript',
      sectionTitle: sectionTitle.trim(),
      outline: outline.trim(),
      content: '',
      order: ordered.length + 1,
      targetWords: Number(targetWords) || 500,
      status: 'outline',
      projectId: projects[0]?.id || '',
      linkedReferenceIds: [],
    });
    setSectionTitle('');
    setOutline('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Writing workspace</h1>
          <MetaRow items={[`${ordered.length} section(s)`, `${totalWords} words drafted`, totalTarget ? `${totalTarget} target words` : '']} className="mt-1" />
        </div>
        <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
          <Plus size={16} weight="regular" />
          <span>New section</span>
        </Button>
      </div>

      {ordered.length === 0 ? (
        <EmptyState
          title="No draft sections yet"
          description="Structure your manuscript outline by chapter or section and monitor drafting progress word by word."
          actionLabel="Create first section"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 divide-y divide-[var(--border-subtle)] bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl overflow-hidden">
            {ordered.map((sec) => {
              const words = wordCount(sec.content);
              const pct = sec.targetWords ? Math.min(100, Math.round((words / sec.targetWords) * 100)) : 0;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedId(sec.id)}
                  className={`w-full text-left p-4 cursor-pointer motion-surface ${
                    active?.id === sec.id ? 'bg-[var(--surface-primary-selected)]' : 'hover:bg-[var(--surface-primary-hover)]'
                  }`}
                >
                  <p className="title-4 text-[var(--text-primary)] truncate">{sec.sectionTitle}</p>
                  <MetaRow items={[sec.status, `${words} / ${sec.targetWords} words`]} className="mt-1" />
                  <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--surface-tertiary)] overflow-hidden">
                    <div className="h-full bg-[var(--action-primary)]" style={{ width: `${pct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>

          {active ? (
            <Surface className="lg:col-span-8 p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="caption-4 text-[var(--text-tertiary)]">{active.documentTitle}</span>
                  <h2 className="heading-5 text-[var(--text-primary)]">{active.sectionTitle}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={active.status}
                    onChange={(e) => onSave({ status: e.target.value as WritingSection['status'] }, active.id)}
                    className="min-w-[120px]"
                  >
                    <option value="outline">Outline</option>
                    <option value="drafting">Drafting</option>
                    <option value="revising">Revising</option>
                    <option value="final">Final</option>
                  </Select>
                  <button
                    type="button"
                    onClick={() => onDelete(active.id)}
                    aria-label="Delete section"
                    className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error)] cursor-pointer"
                  >
                    <Trash size={16} weight="regular" />
                  </button>
                </div>
              </div>

              <div>
                <FieldLabel htmlFor="wrt-outline">Outline notes</FieldLabel>
                <TextArea
                  id="wrt-outline"
                  key={`${active.id}-out`}
                  rows={2}
                  defaultValue={active.outline}
                  onBlur={(e) => {
                    if (e.target.value !== active.outline) onSave({ outline: e.target.value }, active.id);
                  }}
                />
              </div>

              <div>
                <FieldLabel htmlFor="wrt-content">
                  Draft prose ({wordCount(active.content)} words · saves automatically on blur)
                </FieldLabel>
                <TextArea
                  id="wrt-content"
                  key={`${active.id}-body`}
                  rows={12}
                  defaultValue={active.content}
                  onBlur={(e) => {
                    if (e.target.value !== active.content) onSave({ content: e.target.value }, active.id);
                  }}
                  placeholder="Write your manuscript prose here."
                />
              </div>

              {references.length > 0 ? (
                <div className="pt-3 border-t border-[var(--border-subtle)]">
                  <p className="title-5 text-[var(--text-tertiary)] mb-2">Quick insert citation key</p>
                  <div className="flex flex-wrap gap-2">
                    {references.slice(0, 8).map((ref) => (
                      <button
                        key={ref.id}
                        type="button"
                        onClick={() => {
                          const next = `${active.content}${active.content.endsWith(' ') ? '' : ' '}[@${ref.citeKey}]`;
                          onSave({ content: next }, active.id);
                        }}
                        className="button-xsm px-2.5 py-1 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-mono-data cursor-pointer"
                      >
                        @{ref.citeKey}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </Surface>
          ) : null}
        </div>
      )}

      <Modal open={modalOpen} title="Add manuscript section" onClose={() => setModalOpen(false)}>
        <form onSubmit={submitNew} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="w-doc">Document title</FieldLabel>
              <Input id="w-doc" value={documentTitle} onChange={(e) => setDocumentTitle(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="w-target">Target words</FieldLabel>
              <Input id="w-target" type="number" min={50} value={targetWords} onChange={(e) => setTargetWords(Number(e.target.value))} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="w-sec" required>Section heading</FieldLabel>
            <Input id="w-sec" value={sectionTitle} onChange={(e) => setSectionTitle(e.target.value)} placeholder="3. Findings and Discussion" />
          </div>
          <div>
            <FieldLabel htmlFor="w-out">Outline summary</FieldLabel>
            <TextArea id="w-out" rows={3} value={outline} onChange={(e) => setOutline(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Create section</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

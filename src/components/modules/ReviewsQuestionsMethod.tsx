import React, { useState } from 'react';
import { PencilSimple, Plus, Printer, Trash } from '@phosphor-icons/react';
import type {
  LiteratureReviewSection,
  MethodologyPlan,
  MethodologyVariable,
  Paper,
  Project,
  ResearchQuestion,
} from '../../types/research';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  MetaRow,
  Modal,
  Select,
  Surface,
  TextArea,
} from '../ui';

export function LiteratureReviewModule({
  reviews,
  papers,
  projects,
  onSave,
  onDelete,
}: {
  reviews: LiteratureReviewSection[];
  papers: Paper[];
  projects: Project[];
  onSave: (data: Partial<LiteratureReviewSection>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LiteratureReviewSection | null>(null);
  const [title, setTitle] = useState('');
  const [theme, setTheme] = useState('');
  const [synthesis, setSynthesis] = useState('');
  const [projectId, setProjectId] = useState('');

  const [compPaperId, setCompPaperId] = useState('');
  const [compSummary, setCompSummary] = useState('');
  const [compMethod, setCompMethod] = useState('');
  const [compFindings, setCompFindings] = useState('');
  const [compLimit, setCompLimit] = useState('');
  const [addingToId, setAddingToId] = useState<string | null>(null);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setTheme('');
    setSynthesis('');
    setProjectId(projects[0]?.id || '');
    setModalOpen(true);
  };

  const openEdit = (r: LiteratureReviewSection) => {
    setEditing(r);
    setTitle(r.title);
    setTheme(r.theme);
    setSynthesis(r.synthesis);
    setProjectId(r.projectId);
    setModalOpen(true);
  };

  const submitSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onSave(
      {
        title: title.trim(),
        theme: theme.trim(),
        synthesis,
        projectId,
        order: editing?.order || reviews.length + 1,
        entries: editing?.entries || [],
      },
      editing?.id
    );
    setModalOpen(false);
  };

  const addComparison = async (section: LiteratureReviewSection) => {
    await onSave(
      {
        entries: [
          ...section.entries,
          {
            paperId: compPaperId,
            summary: compSummary.trim(),
            methodology: compMethod.trim(),
            keyFindings: compFindings.trim(),
            limitations: compLimit.trim(),
          },
        ],
      },
      section.id
    );
    setCompPaperId('');
    setCompSummary('');
    setCompMethod('');
    setCompFindings('');
    setCompLimit('');
    setAddingToId(null);
  };

  const paperTitle = (id: string) => papers.find((p) => p.id === id)?.title || 'Unlinked source';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Literature review</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Group papers by theme, compare findings side by side, and print review sections.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer size={16} weight="regular" />
            <span>Print review</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openNew}>
            <Plus size={16} weight="regular" />
            <span>New theme section</span>
          </Button>
        </div>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          title="No review sections created"
          description="Create thematic sections to synthesize research findings and compare methods across papers."
          actionLabel="Create theme section"
          onAction={openNew}
        />
      ) : (
        <div className="space-y-6">
          {reviews.map((sec) => (
            <Surface key={sec.id} className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="heading-5 text-[var(--text-primary)]">{sec.title}</h2>
                  <MetaRow items={[sec.theme || 'General theme', `${sec.entries.length} compared source(s)`]} className="mt-1" />
                </div>
                <div className="flex items-center gap-1 no-print shrink-0">
                  <Button variant="secondary" size="xsm" onClick={() => setAddingToId(addingToId === sec.id ? null : sec.id)}>
                    Add comparison row
                  </Button>
                  <button
                    type="button"
                    onClick={() => openEdit(sec)}
                    aria-label="Edit section"
                    className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-primary-hover)] cursor-pointer"
                  >
                    <PencilSimple size={16} weight="regular" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(sec.id)}
                    aria-label="Delete section"
                    className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error)] cursor-pointer"
                  >
                    <Trash size={16} weight="regular" />
                  </button>
                </div>
              </div>

              {sec.synthesis ? (
                <p className="body-3 text-[var(--text-secondary)]">{sec.synthesis}</p>
              ) : null}

              {addingToId === sec.id ? (
                <div className="p-4 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)] space-y-3 no-print">
                  <Select value={compPaperId} onChange={(e) => setCompPaperId(e.target.value)}>
                    <option value="">Select paper from library</option>
                    {papers.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </Select>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input value={compSummary} onChange={(e) => setCompSummary(e.target.value)} placeholder="Summary" />
                    <Input value={compMethod} onChange={(e) => setCompMethod(e.target.value)} placeholder="Methodology" />
                    <Input value={compFindings} onChange={(e) => setCompFindings(e.target.value)} placeholder="Key findings" />
                    <Input value={compLimit} onChange={(e) => setCompLimit(e.target.value)} placeholder="Limitations" />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" size="xsm" onClick={() => setAddingToId(null)}>Cancel</Button>
                    <Button variant="primary" size="xsm" onClick={() => addComparison(sec)}>Save row</Button>
                  </div>
                </div>
              ) : null}

              {sec.entries.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-primary)] caption-3 text-[var(--text-tertiary)]">
                        <th className="py-2 pr-4">Source</th>
                        <th className="py-2 pr-4">Methodology</th>
                        <th className="py-2 pr-4">Key findings</th>
                        <th className="py-2">Limitations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] body-6 text-[var(--text-primary)]">
                      {sec.entries.map((entry, idx) => (
                        <tr key={idx}>
                          <td className="py-3 pr-4 align-top font-medium">{paperTitle(entry.paperId)}</td>
                          <td className="py-3 pr-4 align-top text-[var(--text-secondary)]">{entry.methodology}</td>
                          <td className="py-3 pr-4 align-top">{entry.keyFindings || entry.summary}</td>
                          <td className="py-3 align-top text-[var(--text-secondary)]">{entry.limitations}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </Surface>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit review section' : 'New theme section'} onClose={() => setModalOpen(false)}>
        <form onSubmit={submitSection} className="space-y-4">
          <div>
            <FieldLabel htmlFor="rev-title" required>Section title</FieldLabel>
            <Input id="rev-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="rev-theme">Theme label</FieldLabel>
            <Input id="rev-theme" value={theme} onChange={(e) => setTheme(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="rev-synth">Synthesis narrative</FieldLabel>
            <TextArea id="rev-synth" rows={4} value={synthesis} onChange={(e) => setSynthesis(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Save section</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function QuestionsModule({
  questions,
  projects,
  onSave,
  onDelete,
}: {
  questions: ResearchQuestion[];
  projects: Project[];
  onSave: (data: Partial<ResearchQuestion>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [kindFilter, setKindFilter] = useState<'all' | ResearchQuestion['kind']>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [kind, setKind] = useState<ResearchQuestion['kind']>('question');
  const [statement, setStatement] = useState('');
  const [rationale, setRationale] = useState('');
  const [status, setStatus] = useState<ResearchQuestion['status']>('open');
  const [projectId, setProjectId] = useState('');

  const filtered = questions.filter((q) => kindFilter === 'all' || q.kind === kindFilter);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statement.trim()) return;
    await onSave({
      kind,
      statement: statement.trim(),
      rationale: rationale.trim(),
      status,
      projectId,
      linkedPaperIds: [],
    });
    setStatement('');
    setRationale('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Research questions</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Track open questions, testable hypotheses, objectives, and foundational assumptions.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => { setProjectId(projects[0]?.id || ''); setModalOpen(true); }}>
          <Plus size={16} weight="regular" />
          <span>Add entry</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)] w-fit">
        {(['all', 'question', 'hypothesis', 'objective', 'assumption'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKindFilter(k)}
            className={`button-xsm px-3 py-1.5 rounded-md cursor-pointer capitalize ${
              kindFilter === k
                ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] border border-[var(--border-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No research questions recorded"
          description="Clarify your central inquiry, hypotheses, and assumptions before designing experiments."
          actionLabel="Add question"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl">
          {filtered.map((q) => (
            <div key={q.id} className="p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <MetaRow items={[q.kind, q.status]} />
                <p className="title-3 text-[var(--text-primary)]">{q.statement}</p>
                {q.rationale ? <p className="body-6 text-[var(--text-secondary)]">{q.rationale}</p> : null}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Select
                  value={q.status}
                  onChange={(e) => onSave({ status: e.target.value as ResearchQuestion['status'] }, q.id)}
                  className="min-w-[120px]"
                >
                  <option value="open">Open</option>
                  <option value="testing">Testing</option>
                  <option value="supported">Supported</option>
                  <option value="revised">Revised</option>
                  <option value="rejected">Rejected</option>
                </Select>
                <button
                  type="button"
                  onClick={() => onDelete(q.id)}
                  aria-label="Delete entry"
                  className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error)] cursor-pointer"
                >
                  <Trash size={16} weight="regular" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title="Add research framing entry" onClose={() => setModalOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="rq-kind">Type</FieldLabel>
              <Select id="rq-kind" value={kind} onChange={(e) => setKind(e.target.value as ResearchQuestion['kind'])}>
                <option value="question">Research question</option>
                <option value="hypothesis">Hypothesis</option>
                <option value="objective">Objective</option>
                <option value="assumption">Assumption</option>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="rq-status">Status</FieldLabel>
              <Select id="rq-status" value={status} onChange={(e) => setStatus(e.target.value as ResearchQuestion['status'])}>
                <option value="open">Open</option>
                <option value="testing">Testing</option>
                <option value="supported">Supported</option>
                <option value="revised">Revised</option>
                <option value="rejected">Rejected</option>
              </Select>
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="rq-statement" required>Statement</FieldLabel>
            <TextArea id="rq-statement" rows={3} value={statement} onChange={(e) => setStatement(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="rq-rationale">Rationale or context</FieldLabel>
            <TextArea id="rq-rationale" rows={2} value={rationale} onChange={(e) => setRationale(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Save entry</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function MethodologyModule({
  methodologies,
  projects,
  onSave,
  onDelete,
}: {
  methodologies: MethodologyPlan[];
  projects: Project[];
  onSave: (data: Partial<MethodologyPlan>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MethodologyPlan | null>(null);
  const [title, setTitle] = useState('');
  const [approach, setApproach] = useState<MethodologyPlan['approach']>('mixed');
  const [design, setDesign] = useState('');
  const [sampling, setSampling] = useState('');
  const [controls, setControls] = useState('');
  const [ethicsNotes, setEthicsNotes] = useState('');
  const [proceduresText, setProceduresText] = useState('');
  const [variablesText, setVariablesText] = useState('');
  const [projectId, setProjectId] = useState('');

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setApproach('mixed');
    setDesign('');
    setSampling('');
    setControls('');
    setEthicsNotes('');
    setProceduresText('');
    setVariablesText('');
    setProjectId(projects[0]?.id || '');
    setModalOpen(true);
  };

  const openEdit = (m: MethodologyPlan) => {
    setEditing(m);
    setTitle(m.title);
    setApproach(m.approach);
    setDesign(m.design);
    setSampling(m.sampling);
    setControls(m.controls);
    setEthicsNotes(m.ethicsNotes);
    setProceduresText(m.procedures.join('\n'));
    setVariablesText(m.variables.map((v) => `${v.name} | ${v.role} | ${v.measurement}`).join('\n'));
    setProjectId(m.projectId);
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const variables: MethodologyVariable[] = variablesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name = '', roleRaw = 'independent', measurement = ''] = line.split('|').map((s) => s.trim());
        const role: MethodologyVariable['role'] =
          roleRaw === 'dependent' || roleRaw === 'control' || roleRaw === 'confounding'
            ? roleRaw
            : 'independent';
        return { name, role, measurement };
      });
    await onSave(
      {
        title: title.trim(),
        approach,
        design: design.trim(),
        sampling: sampling.trim(),
        controls: controls.trim(),
        ethicsNotes: ethicsNotes.trim(),
        procedures: proceduresText.split('\n').map((s) => s.trim()).filter(Boolean),
        variables,
        projectId,
      },
      editing?.id
    );
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Methodology planner</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Document research designs, variables, sampling rules, procedures, and controls.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openNew}>
          <Plus size={16} weight="regular" />
          <span>New plan</span>
        </Button>
      </div>

      {methodologies.length === 0 ? (
        <EmptyState
          title="No methodology plans yet"
          description="Outline your experimental design, variables, and repeatable procedures before logging trials."
          actionLabel="Create plan"
          onAction={openNew}
        />
      ) : (
        <div className="space-y-6">
          {methodologies.map((m) => (
            <Surface key={m.id} className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="heading-5 text-[var(--text-primary)]">{m.title}</h2>
                  <MetaRow items={[m.approach, `${m.variables.length} variable(s)`, `${m.procedures.length} step(s)`]} />
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => openEdit(m)} aria-label="Edit plan" className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-primary-hover)] cursor-pointer">
                    <PencilSimple size={16} weight="regular" />
                  </button>
                  <button type="button" onClick={() => onDelete(m.id)} aria-label="Delete plan" className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error)] cursor-pointer">
                    <Trash size={16} weight="regular" />
                  </button>
                </div>
              </div>
              {m.design ? <p className="body-6 text-[var(--text-secondary)]">{m.design}</p> : null}
              {m.variables.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-primary)] caption-3 text-[var(--text-tertiary)]">
                        <th className="py-2 pr-4">Variable</th>
                        <th className="py-2 pr-4">Role</th>
                        <th className="py-2">Measurement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] body-6 text-[var(--text-primary)]">
                      {m.variables.map((v, idx) => (
                        <tr key={idx}>
                          <td className="py-2 pr-4 font-medium">{v.name}</td>
                          <td className="py-2 pr-4 capitalize text-[var(--text-secondary)]">{v.role}</td>
                          <td className="py-2 text-[var(--text-secondary)]">{v.measurement}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
              {m.procedures.length > 0 ? (
                <div>
                  <p className="title-5 text-[var(--text-tertiary)] mb-1">Procedure steps</p>
                  <ol className="list-decimal pl-5 space-y-1 body-6 text-[var(--text-primary)]">
                    {m.procedures.map((step, i) => <li key={i}>{step}</li>)}
                  </ol>
                </div>
              ) : null}
              {m.controls || m.ethicsNotes ? (
                <MetaRow items={[m.controls ? `Controls: ${m.controls}` : '', m.ethicsNotes ? `Ethics: ${m.ethicsNotes}` : '']} />
              ) : null}
            </Surface>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit methodology plan' : 'New methodology plan'} onClose={() => setModalOpen(false)} wide>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <FieldLabel htmlFor="meth-title" required>Plan title</FieldLabel>
              <Input id="meth-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="meth-app">Approach</FieldLabel>
              <Select id="meth-app" value={approach} onChange={(e) => setApproach(e.target.value as MethodologyPlan['approach'])}>
                <option value="qualitative">Qualitative</option>
                <option value="quantitative">Quantitative</option>
                <option value="mixed">Mixed methods</option>
                <option value="theoretical">Theoretical</option>
                <option value="computational">Computational</option>
              </Select>
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="meth-design">Design summary</FieldLabel>
            <TextArea id="meth-design" rows={2} value={design} onChange={(e) => setDesign(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="meth-vars">Variables (one per line: name | role | measurement)</FieldLabel>
            <TextArea id="meth-vars" rows={3} value={variablesText} onChange={(e) => setVariablesText(e.target.value)} placeholder="Condition | independent | categorical&#10;Latency | dependent | milliseconds" />
          </div>
          <div>
            <FieldLabel htmlFor="meth-proc">Procedures (one step per line)</FieldLabel>
            <TextArea id="meth-proc" rows={3} value={proceduresText} onChange={(e) => setProceduresText(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="meth-ctrl">Controls</FieldLabel>
              <Input id="meth-ctrl" value={controls} onChange={(e) => setControls(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="meth-ethics">Ethics and data notes</FieldLabel>
              <Input id="meth-ethics" value={ethicsNotes} onChange={(e) => setEthicsNotes(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Save plan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

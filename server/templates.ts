import crypto from 'crypto';
import type {
  DatasetRecord,
  ExperimentLog,
  LiteratureReviewSection,
  MethodologyPlan,
  Paper,
  Project,
  ReadingItem,
  ReferenceRecord,
  ResearchNote,
  ResearchQuestion,
  ResearchTask,
  WritingSection,
} from '../src/types/research.js';
import { parseCsvText, profileDatasetColumns } from '../src/lib/citations.js';
import { saveUserFile } from './storage.js';

function uid(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

export interface StarterTemplateBundle {
  projects: Project[];
  papers: Paper[];
  references: ReferenceRecord[];
  readingItems: ReadingItem[];
  notes: ResearchNote[];
  reviews: LiteratureReviewSection[];
  questions: ResearchQuestion[];
  methodologies: MethodologyPlan[];
  experiments: ExperimentLog[];
  tasks: ResearchTask[];
  datasets: DatasetRecord[];
  writingSections: WritingSection[];
}

/**
 * Generates strictly labeled structural template records so a researcher can explore
 * all 15 modules without introducing fabricated academic citations or fake DOIs.
 */
export function buildStarterTemplates(userId: string): StarterTemplateBundle {
  const now = new Date().toISOString();
  const projectId = uid('proj');
  const paperId = uid('pap');
  const refId = uid('ref');
  const noteId = uid('note');
  const methodId = uid('meth');
  const task1Id = uid('task');

  const projects: Project[] = [
    {
      id: projectId,
      userId,
      title: 'Workspace Walkthrough Project (Template)',
      topic: 'Local knowledge organization',
      description:
        'A starter template project demonstrating how objectives, sources, notes, methodology plans, experiment logs, and manuscript drafts link together. Edit or replace this with your active study.',
      objectives: [
        'Collect and classify primary sources inside the literature library',
        'Synthesize findings by theme in the literature review matrix',
        'Document procedures, measurements, and observations consistently',
      ],
      status: 'active',
      deadline: '2027-03-18',
      tags: ['template', 'workflow'],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const papers: Paper[] = [
    {
      id: paperId,
      userId,
      projectId,
      title: '[Template Entry] Replace with a real paper from your field',
      authors: ['Author Placeholder'],
      year: '2026',
      publicationDate: '2026-01-15',
      venue: 'Unverified local template record',
      doi: '',
      url: '',
      abstract:
        'This template record shows how abstracts, keywords, and local verification status are stored. It is not an academic citation. Import your own BibTeX or RIS files to populate verified references.',
      keywords: ['template', 'unverified'],
      verificationNote: 'Template placeholder only. Not verified against any external index.',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const references: ReferenceRecord[] = [
    {
      id: refId,
      userId,
      projectId,
      paperId,
      entryType: 'misc',
      citeKey: 'template2026entry',
      title: '[Template Entry] Replace with a real source record',
      authors: ['Author Placeholder'],
      year: '2026',
      venue: 'Personal Research Archive (Template)',
      volume: '',
      issue: '',
      pages: '',
      publisher: '',
      doi: '',
      url: '',
      tags: ['template'],
      notes: 'Manual template record showing citation formatting output across APA, MLA, Chicago, IEEE, Harvard, and BibTeX.',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const readingItems: ReadingItem[] = [
    {
      id: uid('read'),
      userId,
      projectId,
      paperId,
      listName: 'Starter Reading Queue',
      status: 'in_progress',
      progress: 40,
      summary: 'Replace with your own critical summary as you annotate each section of the source.',
      keyTakeaways: [
        'Record the core claim in your own words',
        'Note methodological strengths and boundary conditions',
      ],
      annotations: [
        {
          id: uid('ann'),
          pageOrSection: 'Section 1',
          quote: 'Paste a short passage here for direct review.',
          comment: 'Add analytical commentary connecting this passage to your research question.',
          createdAt: now,
        },
      ],
      priority: 'medium',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const notes: ResearchNote[] = [
    {
      id: noteId,
      userId,
      projectId,
      title: 'Research Workspace Orientation Note',
      folder: 'General',
      content:
        'Use notes to capture synthesis ideas, reading reflections, and method decisions. Link notes directly to papers, projects, and other notes so backlinks remain traceable across long investigations.\n\nChecklist for a new study:\n1. Define your central question and assumptions.\n2. Import existing BibTeX or RIS reference files.\n3. Group sources into thematic review sections.\n4. Log trial conditions and upload raw CSV observations.',
      tags: ['orientation', 'template'],
      linkedPaperIds: [paperId],
      linkedNoteIds: [],
      linkedProjectIds: [projectId],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const reviews: LiteratureReviewSection[] = [
    {
      id: uid('rev'),
      userId,
      projectId,
      title: 'Theme 1: Core Definitions and Scope (Template)',
      theme: 'Conceptual framing',
      synthesis:
        'Use each review section to compare how multiple sources define terms, choose methods, and report conflicting observations. Replace this template text with your own synthesis prose.',
      order: 1,
      entries: [
        {
          paperId,
          summary: 'Template slot for summarizing how this source frames the theme.',
          methodology: 'Enter study design or analytical approach.',
          keyFindings: 'Record reported results without extrapolation.',
          limitations: 'Document sample constraints, scope limits, or missing controls.',
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const questions: ResearchQuestion[] = [
    {
      id: uid('rq'),
      userId,
      projectId,
      kind: 'question',
      statement: 'How does structured local indexing change the time required to prepare a thematic literature review?',
      rationale: 'Example question format linking a measurable outcome to an investigative workflow.',
      status: 'open',
      linkedPaperIds: [paperId],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid('rq'),
      userId,
      projectId,
      kind: 'assumption',
      statement: 'Source records entered manually remain locally unverified unless cross checked directly by the researcher.',
      rationale: 'Clarifies the evidentiary boundary of an offline workspace.',
      status: 'supported',
      linkedPaperIds: [],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const methodologies: MethodologyPlan[] = [
    {
      id: methodId,
      userId,
      projectId,
      title: 'Structured Literature Audit Protocol (Template)',
      approach: 'mixed',
      design: 'Iterative screening, thematic coding, and descriptive logging stored locally in JSON.',
      sampling: 'Define inclusion and exclusion criteria before adding sources to the reading queue.',
      variables: [
        {
          name: 'Source screening stage',
          role: 'independent',
          measurement: 'Categorical stage recorded per item',
        },
        {
          name: 'Annotation coverage',
          role: 'dependent',
          measurement: 'Percentage of reading progress and summary completion',
        },
      ],
      procedures: [
        'Import or manually enter bibliographic records',
        'Run local duplicate detection across DOI and normalized title',
        'Record page level annotations and structured review summaries',
      ],
      controls: 'Apply identical screening fields to every candidate source.',
      ethicsNotes: 'Keep personal participant identifiers outside plain exports.',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const experiments: ExperimentLog[] = [
    {
      id: uid('exp'),
      userId,
      projectId,
      methodologyId: methodId,
      title: 'Trial Log Template: Baseline Timing Check',
      date: '2026-12-20',
      status: 'planned',
      procedure: 'Record setup conditions, measurement instruments, and exact steps before starting a trial.',
      observations: 'Log raw observations chronologically during the session.',
      results: 'Summarize measured outcomes and link any uploaded CSV dataset.',
      nextSteps: 'Outline adjustments for the next run or validation check.',
      tags: ['template', 'baseline'],
      attachments: [],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const tasks: ResearchTask[] = [
    {
      id: task1Id,
      userId,
      projectId,
      title: 'Import initial BibTeX or RIS bibliography',
      description: 'Replace the template source record with entries from your actual reference export.',
      status: 'in_progress',
      priority: 'high',
      startDate: '2026-12-27',
      dueDate: '2027-01-08',
      milestone: false,
      dependencyIds: [],
      tags: ['literature'],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid('task'),
      userId,
      projectId,
      title: 'Complete first thematic synthesis section',
      description: 'Draft comparative findings inside the Literature Review module.',
      status: 'todo',
      priority: 'medium',
      startDate: '2027-01-09',
      dueDate: '2027-01-24',
      milestone: true,
      dependencyIds: [task1Id],
      tags: ['writing'],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const csvContent = [
    'run_id,condition,response_time_ms,accuracy_pct,notes',
    'R01,baseline,412,86.4,initial run',
    'R02,baseline,398,87.1,calibrated',
    'R03,baseline,425,85.0,ambient check',
    'R04,structured,318,92.3,indexed workflow',
    'R05,structured,304,93.8,repeat check',
    'R06,structured,329,91.5,final check',
  ].join('\n');
  const saved = saveUserFile(userId, 'template_observations.csv', Buffer.from(csvContent, 'utf-8'));
  const parsed = parseCsvText(csvContent);
  const datasets: DatasetRecord[] = [
    {
      id: uid('data'),
      userId,
      projectId,
      name: 'Template Observation Table (Synthetic)',
      description:
        'A synthetic CSV table illustrating local column profiling, descriptive statistics, and chart plotting. Upload your own CSV files at any time.',
      originalFileName: saved.safeOriginalName,
      storedName: saved.storedName,
      rowCount: parsed.rows.length,
      columns: parsed.columns,
      stats: profileDatasetColumns(parsed.columns, parsed.rows),
      previewRows: parsed.rows,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const writingSections: WritingSection[] = [
    {
      id: uid('wrt'),
      userId,
      projectId,
      documentTitle: 'Draft Manuscript (Template)',
      sectionTitle: '1. Introduction and Scope',
      outline: 'State the context, narrow the open question, and outline the structure of the report.',
      content:
        'Begin drafting your introduction here. Keep every factual claim linked to a reference record stored inside your local bibliography manager so exported drafts remain traceable.',
      order: 1,
      targetWords: 450,
      status: 'outline',
      linkedReferenceIds: [refId],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid('wrt'),
      userId,
      projectId,
      documentTitle: 'Draft Manuscript (Template)',
      sectionTitle: '2. Methodology Summary',
      outline: 'Describe design choices, variables, data collection procedures, and analytical boundaries.',
      content: '',
      order: 2,
      targetWords: 600,
      status: 'outline',
      linkedReferenceIds: [],
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    projects,
    papers,
    references,
    readingItems,
    notes,
    reviews,
    questions,
    methodologies,
    experiments,
    tasks,
    datasets,
    writingSections,
  };
}

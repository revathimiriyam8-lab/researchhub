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

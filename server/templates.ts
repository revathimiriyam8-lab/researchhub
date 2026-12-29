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

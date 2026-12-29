export type CitationStyle = 'apa' | 'mla' | 'chicago' | 'ieee' | 'harvard' | 'bibtex';

export type ProjectStatus = 'planning' | 'active' | 'review' | 'completed' | 'archived';
export type ReadingStatus = 'unread' | 'in_progress' | 'completed' | 'revisit';
export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type ThemeMode = 'light' | 'dark';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  institution: string;
  discipline: string;
  bio: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredUser extends UserProfile {
  passwordHash: string;
  passwordSalt: string;
}

export interface Project {
  id: string;
  userId: string;
  title: string;
  topic: string;
  description: string;
  objectives: string[];
  status: ProjectStatus;
  deadline: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Paper {
  id: string;
  userId: string;
  projectId: string;
  title: string;
  authors: string[];
  year: string;
  publicationDate: string;
  venue: string;
  doi: string;
  url: string;
  abstract: string;
  keywords: string[];
  fileAttachmentId?: string;
  verificationNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReferenceRecord {
  id: string;
  userId: string;
  projectId: string;
  paperId: string;
  entryType: 'article' | 'book' | 'inproceedings' | 'thesis' | 'report' | 'misc';
  citeKey: string;
  title: string;
  authors: string[];
  year: string;
  venue: string;
  volume: string;
  issue: string;
  pages: string;
  publisher: string;
  doi: string;
  url: string;
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReadingAnnotation {
  id: string;
  pageOrSection: string;
  quote: string;
  comment: string;
  createdAt: string;
}

export interface ReadingItem {
  id: string;
  userId: string;
  projectId: string;
  paperId: string;
  listName: string;
  status: ReadingStatus;
  progress: number;
  summary: string;
  keyTakeaways: string[];
  annotations: ReadingAnnotation[];
  priority: TaskPriority;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchNote {
  id: string;
  userId: string;
  projectId: string;
  title: string;
  folder: string;
  content: string;
  tags: string[];
  linkedPaperIds: string[];
  linkedNoteIds: string[];
  linkedProjectIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ReviewThemeEntry {
  paperId: string;
  summary: string;
  methodology: string;
  keyFindings: string;
  limitations: string;
}

export interface LiteratureReviewSection {
  id: string;
  userId: string;
  projectId: string;
  title: string;
  theme: string;
  synthesis: string;
  order: number;
  entries: ReviewThemeEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface ResearchQuestion {
  id: string;
  userId: string;
  projectId: string;
  kind: 'question' | 'hypothesis' | 'objective' | 'assumption';
  statement: string;
  rationale: string;
  status: 'open' | 'testing' | 'supported' | 'revised' | 'rejected';
  linkedPaperIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MethodologyVariable {
  name: string;
  role: 'independent' | 'dependent' | 'control' | 'confounding';
  measurement: string;
}

export interface MethodologyPlan {
  id: string;
  userId: string;
  projectId: string;
  title: string;
  approach: 'qualitative' | 'quantitative' | 'mixed' | 'theoretical' | 'computational';
  design: string;
  sampling: string;
  variables: MethodologyVariable[];
  procedures: string[];
  controls: string;
  ethicsNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttachmentMeta {
  id: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export interface ExperimentLog {
  id: string;
  userId: string;
  projectId: string;
  methodologyId: string;
  title: string;
  date: string;
  status: 'planned' | 'running' | 'completed' | 'inconclusive';
  procedure: string;
  observations: string;
  results: string;
  nextSteps: string;
  tags: string[];
  attachments: AttachmentMeta[];
  createdAt: string;
  updatedAt: string;
}

export interface ResearchTask {
  id: string;
  userId: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  startDate: string;
  dueDate: string;
  milestone: boolean;
  dependencyIds: string[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DatasetColumnStat {
  name: string;
  type: 'numeric' | 'categorical';
  total: number;
  missing: number;
  unique: number;
  mean?: number;
  median?: number;
  min?: number;
  max?: number;
  stdDev?: number;
  sampleValues: string[];
}

export interface DatasetRecord {
  id: string;
  userId: string;
  projectId: string;
  name: string;
  description: string;
  originalFileName: string;
  storedName: string;
  rowCount: number;
  columns: string[];
  stats: DatasetColumnStat[];
  previewRows: Record<string, string | number>[];
  createdAt: string;
  updatedAt: string;
}

export interface WritingSection {
  id: string;
  userId: string;
  projectId: string;
  documentTitle: string;
  sectionTitle: string;
  outline: string;
  content: string;
  order: number;
  targetWords: number;
  status: 'outline' | 'drafting' | 'revising' | 'final';
  linkedReferenceIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UserSettings {
  userId: string;
  citationStyle: CitationStyle;
  theme: ThemeMode;
  compactTables: boolean;
  autoBackupOnExport: boolean;
  defaultProjectId: string;
  updatedAt: string;
}

export interface ActivityEvent {
  id: string;
  userId: string;
  module: string;
  action: string;
  summary: string;
  createdAt: string;
}

export interface BackupEntry {
  id: string;
  filename: string;
  createdAt: string;
  size: number;
}

export interface WorkspacePayload {
  user: UserProfile;
  settings: UserSettings;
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
  activity: ActivityEvent[];
  backups: BackupEntry[];
}

export interface SearchHit {
  id: string;
  module: string;
  title: string;
  snippet: string;
  meta: string;
}

export type ModuleKey =
  | 'dashboard'
  | 'projects'
  | 'library'
  | 'references'
  | 'reading'
  | 'notes'
  | 'reviews'
  | 'questions'
  | 'methodology'
  | 'experiments'
  | 'tasks'
  | 'data'
  | 'writing'
  | 'exports'
  | 'settings';

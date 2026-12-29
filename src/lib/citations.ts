import type {
  CitationStyle,
  DatasetColumnStat,
  ReferenceRecord,
} from '../types/research.js';

function cleanAuthor(author: string): { first: string; last: string; full: string } {
  const trimmed = author.trim();
  if (!trimmed) return { first: '', last: '', full: '' };
  if (trimmed.includes(',')) {
    const [last, ...rest] = trimmed.split(',');
    const first = rest.join(' ').trim();
    return { first, last: last.trim(), full: `${first} ${last.trim()}`.trim() };
  }
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return { first: '', last: parts[0], full: parts[0] };
  const last = parts[parts.length - 1];
  const first = parts.slice(0, -1).join(' ');
  return { first, last, full: trimmed };
}

function initials(first: string): string {
  return first
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => `${p[0].toUpperCase()}.`)
    .join(' ');
}

function formatAuthorsAPA(authors: string[]): string {
  const parsed = authors.map(cleanAuthor).filter((a) => a.last);
  if (parsed.length === 0) return 'Unknown author';
  const list = parsed.map((a) => (a.first ? `${a.last}, ${initials(a.first)}` : a.last));
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]}, & ${list[1]}`;
  return `${list.slice(0, -1).join(', ')}, & ${list[list.length - 1]}`;
}

function formatAuthorsMLA(authors: string[]): string {
  const parsed = authors.map(cleanAuthor).filter((a) => a.last);
  if (parsed.length === 0) return 'Unknown author';
  const first = parsed[0].first ? `${parsed[0].last}, ${parsed[0].first}` : parsed[0].last;
  if (parsed.length === 1) return first;
  if (parsed.length === 2) return `${first}, and ${parsed[1].full}`;
  return `${first}, et al.`;
}

function formatAuthorsIEEE(authors: string[]): string {
  const parsed = authors.map(cleanAuthor).filter((a) => a.last);
  if (parsed.length === 0) return 'Unknown author';
  const list = parsed.map((a) => (a.first ? `${initials(a.first)} ${a.last}` : a.last));
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  return `${list.slice(0, -1).join(', ')}, and ${list[list.length - 1]}`;
}

export function formatCitation(ref: ReferenceRecord, style: CitationStyle): string {
  const year = ref.year.trim() || 'n.d.';
  const title = ref.title.trim() || 'Untitled source';
  const venue = ref.venue.trim();
  const volIssue = [
    ref.volume.trim(),
    ref.issue.trim() ? `(${ref.issue.trim()})` : '',
  ]
    .filter(Boolean)
    .join('');
  const pages = ref.pages.trim();
  const doi = ref.doi.trim()
    ? `https://doi.org/${ref.doi.trim().replace(/^https?:\/\/doi\.org\//i, '')}`
    : '';
  const locator = doi || ref.url.trim();

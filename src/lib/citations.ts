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

  if (style === 'bibtex') {
    const key = ref.citeKey.trim() || generateCiteKey(ref.authors, ref.year, ref.title);
    const fields: Array<[string, string]> = [
      ['author', ref.authors.join(' and ')],
      ['title', ref.title],
      ['year', ref.year],
      ['journal', ref.entryType === 'article' ? ref.venue : ''],
      ['booktitle', ref.entryType === 'inproceedings' ? ref.venue : ''],
      ['publisher', ref.publisher],
      ['volume', ref.volume],
      ['number', ref.issue],
      ['pages', ref.pages],
      ['doi', ref.doi],
      ['url', ref.url],
    ];
    const body = fields
      .filter(([, v]) => v && v.trim())
      .map(([k, v]) => `  ${k} = {${v.trim()}}`)
      .join(',\n');
    return `@${ref.entryType || 'article'}{${key},\n${body}\n}`;
  }

  if (style === 'apa') {
    return [
      `${formatAuthorsAPA(ref.authors)} (${year}).`,
      `${title}.`,
      venue ? `${venue}${volIssue ? `, ${volIssue}` : ''}${pages ? `, ${pages}` : ''}.` : '',
      ref.publisher && !venue ? `${ref.publisher}.` : '',
      locator,
    ]
      .filter(Boolean)
      .join(' ');
  }

  if (style === 'mla') {
    return [
      `${formatAuthorsMLA(ref.authors)}.`,
      `"${title}."`,
      venue ? `${venue},` : '',
      ref.volume ? `vol. ${ref.volume},` : '',
      ref.issue ? `no. ${ref.issue},` : '',
      `${year},`,
      pages ? `pp. ${pages}.` : '',
      locator ? `${locator}.` : '',
    ]
      .filter(Boolean)
      .join(' ')
      .replace(/,\s*$/, '.');
  }

  if (style === 'chicago') {
    return [
      `${formatAuthorsMLA(ref.authors)}.`,
      `${year}.`,
      `"${title}."`,
      venue ? `${venue}${volIssue ? ` ${volIssue}` : ''}${pages ? `: ${pages}` : ''}.` : '',
      ref.publisher && !venue ? `${ref.publisher}.` : '',
      locator ? `${locator}.` : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  if (style === 'ieee') {
    return [
      `${formatAuthorsIEEE(ref.authors)},`,
      `"${title},"`,
      venue ? `${venue},` : '',
      ref.volume ? `vol. ${ref.volume},` : '',
      ref.issue ? `no. ${ref.issue},` : '',

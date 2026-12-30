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
      pages ? `pp. ${pages},` : '',
      `${year}.`,
      ref.doi ? `doi: ${ref.doi.replace(/^https?:\/\/doi\.org\//i, '')}.` : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  return [
    `${formatAuthorsAPA(ref.authors)} (${year})`,
    `'${title}',`,
    venue ? `${venue},` : '',
    ref.volume ? `${ref.volume}${ref.issue ? `(${ref.issue})` : ''},` : '',
    pages ? `pp. ${pages}.` : '',
    locator ? `Available at: ${locator}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export function formatRIS(ref: ReferenceRecord): string {
  const typeMap: Record<ReferenceRecord['entryType'], string> = {
    article: 'JOUR',
    book: 'BOOK',
    inproceedings: 'CONF',
    thesis: 'THES',
    report: 'RPRT',
    misc: 'GEN',
  };
  const lines = [`TY  - ${typeMap[ref.entryType] || 'GEN'}`];
  if (ref.title) lines.push(`TI  - ${ref.title}`);
  for (const author of ref.authors) {
    if (author.trim()) lines.push(`AU  - ${author.trim()}`);
  }
  if (ref.year) lines.push(`PY  - ${ref.year}`);
  if (ref.venue) lines.push(`JO  - ${ref.venue}`);
  if (ref.volume) lines.push(`VL  - ${ref.volume}`);
  if (ref.issue) lines.push(`IS  - ${ref.issue}`);
  if (ref.pages) {
    const [sp, ep] = ref.pages.split(/-+/);
    if (sp) lines.push(`SP  - ${sp.trim()}`);
    if (ep) lines.push(`EP  - ${ep.trim()}`);
  }
  if (ref.publisher) lines.push(`PB  - ${ref.publisher}`);
  if (ref.doi) lines.push(`DO  - ${ref.doi}`);
  if (ref.url) lines.push(`UR  - ${ref.url}`);
  for (const tag of ref.tags) {
    if (tag.trim()) lines.push(`KW  - ${tag.trim()}`);
  }
  if (ref.notes) lines.push(`N1  - ${ref.notes.replace(/\s+/g, ' ')}`);
  lines.push('ER  - ');
  return lines.join('\n');
}

export function generateCiteKey(authors: string[], year: string, title: string): string {
  const firstAuthor = authors[0] ? cleanAuthor(authors[0]).last : 'source';
  const cleanA = firstAuthor.toLowerCase().replace(/[^a-z0-9]/g, '') || 'source';
  const cleanY = (year || '').replace(/[^0-9]/g, '').slice(0, 4) || 'nd';
  const word =
    (title || 'item')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .find((w) => w.length > 3) || 'ref';
  return `${cleanA}${cleanY}${word}`;
}

export interface ParsedReferenceInput {
  entryType: ReferenceRecord['entryType'];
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
  abstract?: string;
}

export function parseBibTeX(raw: string): ParsedReferenceInput[] {
  const entries: ParsedReferenceInput[] = [];
  const blocks = raw
    .split(/@(?=[a-zA-Z]+\s*\{)/)
    .map((b) => b.trim())
    .filter(Boolean);

  for (const block of blocks) {
    const headerMatch = block.match(/^([a-zA-Z]+)\s*\{\s*([^,]+),([\s\S]*)\}$/);
    if (!headerMatch) continue;
    const rawType = headerMatch[1].toLowerCase();
    const citeKey = headerMatch[2].trim();
    const body = headerMatch[3];

    const entryType: ReferenceRecord['entryType'] =
      rawType === 'article' ||
      rawType === 'book' ||
      rawType === 'inproceedings' ||
      rawType === 'thesis' ||
      rawType === 'report'
        ? rawType
        : rawType === 'phdthesis' || rawType === 'mastersthesis'
          ? 'thesis'
          : rawType === 'conference'
            ? 'inproceedings'
            : 'misc';

    const fields: Record<string, string> = {};
    const fieldRegex = /([a-zA-Z_]+)\s*=\s*(?:\{((?:[^{}]|\{[^{}]*\})*)\}|"([^"]*)"|([0-9]+))/g;
    let match: RegExpExecArray | null;
    while ((match = fieldRegex.exec(body)) !== null) {
      const k = match[1].toLowerCase();
      const v = (match[2] ?? match[3] ?? match[4] ?? '')
        .replace(/\s+/g, ' ')
        .replace(/[{}]/g, '')
        .trim();
      fields[k] = v;
    }

    const authors = fields.author
      ? fields.author
          .split(/\s+and\s+/i)
          .map((a) => a.trim())
          .filter(Boolean)
      : [];
    const title = fields.title || '';
    if (!title) continue;

    entries.push({
      entryType,
      citeKey: citeKey || generateCiteKey(authors, fields.year || '', title),
      title,
      authors,
      year: fields.year || '',
      venue: fields.journal || fields.booktitle || '',
      volume: fields.volume || '',
      issue: fields.number || '',
      pages: fields.pages || '',
      publisher: fields.publisher || '',
      doi: fields.doi || '',
      url: fields.url || '',
      tags: fields.keywords
        ? fields.keywords
            .split(/[,;]/)
            .map((k) => k.trim())
            .filter(Boolean)
        : [],
      notes: fields.note || '',
      abstract: fields.abstract || '',
    });
  }
  return entries;
}

export function parseRIS(raw: string): ParsedReferenceInput[] {
  const entries: ParsedReferenceInput[] = [];
  const lines = raw.split(/\r?\n/);
  let current: ParsedReferenceInput | null = null;
  let startPage = '';
  let endPage = '';

  const flush = () => {
    if (!current || !current.title) {
      current = null;
      startPage = '';
      endPage = '';
      return;
    }
    if (startPage || endPage) {
      current.pages = [startPage, endPage].filter(Boolean).join('-');
    }
    if (!current.citeKey) {
      current.citeKey = generateCiteKey(current.authors, current.year, current.title);
    }
    entries.push(current);
    current = null;
    startPage = '';
    endPage = '';
  };

  for (const rawLine of lines) {
    const match = rawLine.match(/^([A-Z0-9]{2})\s{1,2}-\s?(.*)$/);
    if (!match) continue;
    const tag = match[1];
    const value = match[2].trim();

    if (tag === 'TY') {
      flush();
      const map: Record<string, ReferenceRecord['entryType']> = {
        JOUR: 'article',
        BOOK: 'book',
        CONF: 'inproceedings',
        CPAPER: 'inproceedings',
        THES: 'thesis',
        RPRT: 'report',
      };
      current = {
        entryType: map[value.toUpperCase()] || 'misc',
        citeKey: '',
        title: '',
        authors: [],
        year: '',
        venue: '',
        volume: '',
        issue: '',
        pages: '',
        publisher: '',
        doi: '',
        url: '',
        tags: [],
        notes: '',
        abstract: '',
      };
      continue;
    }

    if (tag === 'ER') {
      flush();
      continue;
    }

    if (!current) continue;
    if (tag === 'TI' || tag === 'T1') current.title = current.title || value;
    else if (tag === 'AU' || tag === 'A1') current.authors.push(value);
    else if (tag === 'PY' || tag === 'Y1') current.year = value.slice(0, 4);
    else if (tag === 'JO' || tag === 'JF' || tag === 'T2') current.venue = current.venue || value;
    else if (tag === 'VL') current.volume = value;
    else if (tag === 'IS') current.issue = value;
    else if (tag === 'SP') startPage = value;
    else if (tag === 'EP') endPage = value;
    else if (tag === 'PB') current.publisher = value;
    else if (tag === 'DO') current.doi = value;
    else if (tag === 'UR') current.url = value;
    else if (tag === 'KW') current.tags.push(value);
    else if (tag === 'N1') current.notes = current.notes ? `${current.notes} ${value}` : value;
    else if (tag === 'AB')
      current.abstract = current.abstract ? `${current.abstract} ${value}` : value;
  }
  flush();
  return entries;
}

export function normalizeComparable(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export interface DuplicateGroup {
  reason: string;
  items: ReferenceRecord[];
}

export function detectDuplicateReferences(refs: ReferenceRecord[]): DuplicateGroup[] {
  const byDoi = new Map<string, ReferenceRecord[]>();
  const byTitleYear = new Map<string, ReferenceRecord[]>();

  for (const ref of refs) {
    const doi = normalizeComparable(ref.doi.replace(/^https?:\/\/doi\.org\//i, ''));
    if (doi.length >= 6) {
      byDoi.set(doi, [...(byDoi.get(doi) || []), ref]);
    }
    const title = normalizeComparable(ref.title);
    if (title.length >= 8) {
      const key = `${title}::${ref.year.trim()}`;
      byTitleYear.set(key, [...(byTitleYear.get(key) || []), ref]);
    }
  }

  const seen = new Set<string>();
  const groups: DuplicateGroup[] = [];

  for (const [, items] of byDoi) {
    if (items.length > 1) {
      const sig = items
        .map((i) => i.id)
        .sort()
        .join('|');
      if (!seen.has(sig)) {
        seen.add(sig);
        groups.push({ reason: 'Matching DOI identifier', items });
      }
    }
  }

  for (const [, items] of byTitleYear) {
    if (items.length > 1) {
      const sig = items
        .map((i) => i.id)
        .sort()
        .join('|');
      if (!seen.has(sig)) {
        seen.add(sig);
        groups.push({ reason: 'Matching normalized title and year', items });
      }
    }
  }

  return groups;
}

export function parseCsvText(csvText: string): {
  columns: string[];
  rows: Record<string, string | number>[];
} {
  const lines: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const text = csvText.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) {
        lines.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) {
    lines.push(row);
  }

  if (lines.length === 0) return { columns: [], rows: [] };
  const rawHeaders = lines[0];
  const columns = rawHeaders.map((h, idx) => h || `column_${idx + 1}`);
  const rows: Record<string, string | number>[] = [];

  for (let r = 1; r < lines.length; r += 1) {
    const record: Record<string, string | number> = {};
    for (let c = 0; c < columns.length; c += 1) {
      const rawVal = lines[r][c] ?? '';
      if (rawVal !== '' && /^-?\d+(\.\d+)?$/.test(rawVal)) {
        record[columns[c]] = Number(rawVal);
      } else {
        record[columns[c]] = rawVal;
      }
    }
    rows.push(record);
  }
  return { columns, rows };
}

export function profileDatasetColumns(
  columns: string[],
  rows: Record<string, string | number>[]
): DatasetColumnStat[] {
  return columns.map((name) => {
    const rawValues = rows.map((r) => r[name]);
    const nonEmpty = rawValues.filter((v) => v !== '' && v !== null && v !== undefined);
    const missing = rawValues.length - nonEmpty.length;
    const unique = new Set(nonEmpty.map((v) => String(v))).size;
    const numericVals = nonEmpty
      .map((v) => (typeof v === 'number' ? v : Number(v)))
      .filter((n) => Number.isFinite(n));

    const isNumeric = nonEmpty.length > 0 && numericVals.length / nonEmpty.length >= 0.8;
    if (isNumeric && numericVals.length > 0) {
      const sorted = [...numericVals].sort((a, b) => a - b);
      const sum = sorted.reduce((acc, n) => acc + n, 0);
      const mean = sum / sorted.length;
      const mid = Math.floor(sorted.length / 2);
      const median =
        sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
      const variance =
        sorted.reduce((acc, n) => acc + (n - mean) ** 2, 0) / sorted.length;
      const stdDev = Math.sqrt(variance);
      return {
        name,
        type: 'numeric',
        total: rows.length,
        missing,
        unique,
        mean: Number(mean.toFixed(3)),
        median: Number(median.toFixed(3)),
        min: Number(sorted[0].toFixed(3)),
        max: Number(sorted[sorted.length - 1].toFixed(3)),
        stdDev: Number(stdDev.toFixed(3)),
        sampleValues: sorted.slice(0, 4).map(String),
      };
    }

    return {
      name,
      type: 'categorical',
      total: rows.length,
      missing,
      unique,
      sampleValues: Array.from(new Set(nonEmpty.map(String))).slice(0, 4),
    };
  });
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

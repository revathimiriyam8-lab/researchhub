# ResearchHub

**Organize Knowledge. Advance Discovery.**

ResearchHub is a quiet, local-first academic research and knowledge management workspace backed by atomic local JSON files. No external APIs, AI services, databases, or API keys are required.

## Core Modules

1. **Research Dashboard** — Active projects, reading progress, pending tasks, recent notes, and activity log.
2. **Research Projects** — Objectives, topics, descriptions, deadlines, tags, and status tracking.
3. **Literature Library** — Paper records with authors, publication dates, venues, abstracts, keywords, and local verification status notes.
4. **Reference Manager** — Manual entry, local BibTeX and RIS import, duplicate detection, and citation formatting (APA, MLA, Chicago, IEEE, Harvard, BibTeX).
5. **Reading Workspace** — Reading lists, progress sliders, critical summaries, and page or section annotations.
6. **Research Notes** — Folders, tags, structured content blocks, source links, and bidirectional backlinks.
7. **Literature Review** — Thematic sections with side-by-side comparison tables and printable output.
8. **Research Questions** — Questions, hypotheses, objectives, and assumptions with status tracking.
9. **Methodology Planner** — Approach, design, sampling, variables table, procedures, controls, and ethics notes.
10. **Experiment Logbook** — Trial dates, procedures, observations, results, next steps, and safe local file attachments.
11. **Task and Timeline Manager** — Priorities, due dates, milestones, and task dependencies.
12. **Data Workspace** — Local CSV upload, descriptive statistics (unique, missing, mean, median, min, max, standard deviation), and interactive Bar, Line, and Scatter charts.
13. **Writing Workspace** — Manuscript sections, outlines, drafting progress word counts, and quick cite key insertion.
14. **Export Center** — Complete JSON archive, CSV tables, BibTeX (`.bib`), RIS (`.ris`), and printable reports.
15. **Settings** — Researcher profile, password update, default citation style, Light/Dark theme, and timestamped JSON backup snapshots.

## Local Storage & Safety

- All records are stored in `data/*.json` using temporary file writes, `fsync`, and atomic renames.
- Uploaded files and experiment attachments are stored under `uploads/<userId>/` with extension allowlists (`.csv`, `.txt`, `.md`, `.bib`, `.ris`, `.json`, `.pdf`, `.png`, `.jpg`, `.jpeg`), an 8 MB limit, sanitized filenames, and strict directory boundary checks.
- Passwords are salted and hashed with Node `crypto.scryptSync` and verified via `crypto.timingSafeEqual`.
- Sessions use HMAC-SHA256 signed `HttpOnly; Secure; SameSite=None; Partitioned` cookies plus in-memory Bearer token headers and origin/header CSRF verification on mutations.
- Up to 12 rotating JSON backup snapshots are stored per user in `data/backups/<userId>/`.

## Running Locally

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
npm start
```

The server listens on port `3000`.

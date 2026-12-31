# ResearchHub — Research Management Studio

ResearchHub is a research organization platform designed to help students, researchers, and academic teams manage research projects, literature, references, notes, experiments, tasks, and academic writing.

## Features

- Research project dashboard
- Research project management
- Literature library
- Reference manager
- Reading workspace
- Research notes and annotations
- Literature review organization
- Research question management
- Methodology documentation
- Experiment logbook
- Research task tracking
- Project timeline
- CSV data workspace
- Academic writing workspace
- Import and export support
- BibTeX and RIS import where supported
- Research progress reports

## Technology Stack

- Python
- Flask
- Flask Blueprints
- HTML5
- CSS3
- JavaScript
- Bootstrap 5
- JSON file-based storage
- CSV processing

## Project Structure

```text
ResearchHub/
├── app.py
├── config.py
├── requirements.txt
├── data/
├── blueprints/
│   ├── auth/
│   ├── dashboard/
│   ├── projects/
│   ├── literature/
│   ├── references/
│   ├── notes/
│   ├── experiments/
│   └── reports/
├── templates/
├── static/
│   ├── css/
│   ├── js/
│   └── assets/
└── README.md
```

## Installation

```bash
git clone YOUR_REPOSITORY_URL
cd ResearchHub
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000/`.

## Storage

Research projects, references, notes, and related information are stored in local JSON files. CSV and reference imports are processed locally.

No database, external AI API, or API key is required. Reference information should not be presented as externally verified unless it has actually been verified.

## Design Direction

An academic editorial interface combining deep plum, warm paper, muted amber, and graphite.

## Project Goal

To provide a structured research workspace that supports the complete organization of academic research activities.

---
name: ingest-syllabus
description: Convert a raw syllabus PDF into structured JSON/YAML/CSV trackers and Hinglish LLM Wiki notes.
---

# Workflow: Ingest Syllabus PDF

1. Save the immutable syllabus PDF in `wiki/raw/syllabus/`.
2. Extract text (using Python `pypdf`/`pdfplumber` or `read_file` on PDF pages).
3. Update `study/syllabus.json` with exact semesters, subject codes, unit titles, and topics.
4. Populate `study/topics.csv` with every topic set to `status=not_started`, `confidence_1_to_5=0`.
5. Update `study/progress.yaml` `total_topics` count and `next_actions`.
6. Create concise Hinglish topic pages in `wiki/topics/<subject>/<topic>.md` following `wiki/SCHEMA.md`.
7. Add all new pages to `wiki/index.md` and `study/index.md`, append to `wiki/log.md`, and run `harness/verify.ps1`.

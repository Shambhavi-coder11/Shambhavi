# Study & Active Recall Index

> **Rule:** Zero copy-pen workflow. Every topic is explained in simple **Hinglish** (easy Hindi + key English terms) with short recall quizzes.

## Tracking Files
- `study/syllabus.json` — Structured subjects, units, and topic metadata.
- `study/progress.yaml` — Current study streak, completed/pending counts, and next priority topic.
- `study/topics.csv` — Flat tabular tracker for every topic (`status`, `confidence`, `last_revised`, `next_review`).

## How Sessions Work
1. Drop syllabus PDF into `wiki/raw/syllabus/` (or share in chat).
2. Agent runs the `study-ingest` workflow (`skills/study-ingest/SKILL.md`) to populate `syllabus.json`, `topics.csv`, `progress.yaml`, and `wiki/topics/*.md`.
3. Each session teaches 1–2 bite-sized concepts in Hinglish and ends with 3 active-recall questions.
4. Answers update `confidence` and `next_review` in `topics.csv` and `progress.yaml`.

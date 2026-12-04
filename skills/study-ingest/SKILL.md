---
name: study-ingest
description: Ingest a syllabus PDF from wiki/raw/syllabus/ into LLM Wiki notes and sync study JSON, YAML, and CSV trackers.
---
# Study Ingest Workflow

1. Place raw syllabus PDF inside `wiki/raw/syllabus/` (never edit raw PDFs).
2. Extract subjects, units, and individual topics.
3. Update `study/syllabus.json` with full subject/unit/topic hierarchy.
4. Populate `study/topics.csv` rows (`subject,unit,topic,status,confidence_1_to_5,last_revised,next_review,wiki_page`).
5. Create Hinglish summary pages in `wiki/topics/<slug>.md` using the `wiki/SCHEMA.md` template.
6. Update `wiki/index.md`, `study/progress.yaml`, and append to `wiki/log.md`.
7. Run `powershell -ExecutionPolicy Bypass -File harness/verify.ps1`.

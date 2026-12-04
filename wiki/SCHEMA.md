# LLM Wiki Schema (Andrej Karpathy Pattern)

## Three-Layer Architecture
1. **Layer 1 (`wiki/raw/`):** Immutable source material — syllabus PDFs, old CVs, job descriptions, reference sheets. Never edit raw files; only add new ones.
2. **Layer 2 (`wiki/*.md`, `wiki/index.md`, `wiki/log.md`):** LLM-compiled, interlinked knowledge base. Pages use `[[wikilinks]]` and concise Hinglish + technical English summaries.
3. **Layer 3 (`AGENTS.md` + `wiki/SCHEMA.md`):** Rules governing how the agent ingests, queries, and lints the wiki.

## Core Operations
- **Ingest:** When a new file lands in `wiki/raw/` (e.g., a syllabus PDF or JD):
  1. Extract key concepts, topics, and requirements.
  2. Create or update topic pages in `wiki/topics/` or `wiki/concepts/`.
  3. Flag contradictions or prerequisites clearly.
  4. Update `wiki/index.md` with a one-line summary per page.
  5. Sync `study/syllabus.json`, `study/topics.csv`, and `study/progress.yaml` if it's syllabus material.
  6. Append an entry to `wiki/log.md`.
- **Query:** Start from `wiki/index.md`, follow `[[wikilinks]]`, and answer using compiled knowledge first.
- **Lint:** Run `harness/verify.ps1` to detect orphan pages, broken `[[wikilinks]]`, or index drift.

## Page Template
```markdown
# Topic Name
- **Tags:** #subject #unit
- **Status:** not_started | learning | revising | mastered
- **Hinglish Summary:** 2-3 simple lines explaining what it is and why it matters.
- **Key Points (No-Notes Recall):** Bullet points with bold keywords.
- **Quick Recall Questions:** 3 short questions + hidden/toggle or inline answers.
- **Links:** [[Related Topic]]
```

# AGENTS.md — Repository Harness Contract

> **Map, Not a Manual** (OpenAI Harness Engineering + Google Harness 2.0 + Karpathy LLM Wiki).
> Keep this file concise. Load deep rules from `docs/`, `skills/`, and `wiki/SCHEMA.md` on demand.

## 1. Repository Map
- `wiki/` — **LLM Wiki** (Karpathy pattern): `raw/` (immutable inputs), compiled `.md` notes, `index.md`, `log.md`, `SCHEMA.md`.
- `study/` — **Syllabus & Recall System**: `syllabus.json`, `progress.yaml`, `topics.csv`, `index.md` (Hinglish, zero copy-pen workflow).
- `resume/` — **1-Page LaTeX CV**: `templates/` (`.tex`), `bin/` (build/aux files, gitignored), `output/` (`.pdf`), `tailored/` (role-specific).
- `jobs/` — **Job & Internship Pipeline**: `indore_companies.csv`, `applications.csv`, `outreach_templates/`.
- `profiles/` — **Career Profiles**: `github.md`, `linkedin.md`, `leetcode.csv` (targets, drafts, streaks).
- `portfolio/` — **Personal Portfolio Site**: static web portfolio deployable to GitHub Pages.
- `ai/` — **AI Submodule Workspace**: dedicated setup for future AI GitHub submodule projects.
- `skills/` — **On-Demand Workflows** (Progressive Disclosure): `SKILL.md` per workflow.
- `harness/` — **Guides & Sensors**: schemas, validation scripts (`harness/verify.ps1`), and `memory/lessons.md`.
- `docs/` — **Durable Architecture & Decisions**: ADRs and design specs.
- `.work/` — **Gitignored Scratch Space**: active task plans and temporary artifacts.

## 2. Work Loop (Every Session)
1. **Rehydrate:** Read `AGENTS.md`, `wiki/index.md`, `study/progress.yaml`, and `harness/memory/lessons.md`.
2. **Plan:** Define small, atomic changes; record non-trivial plans in `.work/`.
3. **Change:** Edit cleanly; never duplicate state across files without updating indexes.
4. **Verify (Sensors):** Run `powershell -ExecutionPolicy Bypass -File harness/verify.ps1` before committing.
5. **Persist:** Append to `wiki/log.md`, commit with clear message, and push to private GitHub remote.

## 3. Hard Constraints
- **Language for Study:** Explain concepts in simple **Hinglish** (easy Hindi + key English terms) with short active-recall quizzes; do not assume copy-pen note-taking.
- **Brutal Honesty:** Never fabricate skills, metrics, completed topics, or tool outputs. If blocked by auth/permissions/CAPTCHA, state the exact blocker and steps for the user.
- **Immutability:** Never modify files inside `wiki/raw/` or `rough/`.
- **LaTeX Hygiene:** All `.aux`/`.log`/`.out` bin files must go into `resume/bin/`; final PDFs go into `resume/output/`.
- **Security:** Never commit `.env`, passwords, tokens, or personal credentials.

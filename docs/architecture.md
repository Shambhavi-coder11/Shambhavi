# Architecture Decision Record: Harness 2.0 + OpenAI Harness + LLM Wiki

## Context
This repository serves as Shambhavi's single personal OS for:
1. B.Tech CSE 3rd Year syllabus mastery (Hinglish, zero copy-pen, active recall).
2. Career acceleration (1-page LaTeX CV, portfolio, LeetCode/GitHub/LinkedIn tracking, Indore job & internship pipeline).
3. Future AI submodule projects (`ai/`).

## Design Principles
1. **OpenAI Harness Engineering ("Map, Not a Manual"):**
   - Root `AGENTS.md` stays concise (<100 lines) with a strict Work Loop (`Rehydrate -> Plan -> Change -> Verify -> Persist`).
   - `.work/` isolates active scratch/plans and is gitignored.
   - Subdirectories (`study/`, etc.) hold scoped `AGENTS.md` files so domain rules don't pollute unrelated tasks.
2. **Google Harness Engineering 2.0 (Progressive Disclosure + Guides & Sensors):**
   - **Guides (Pre-action):** `skills/*/SKILL.md` and `wiki/SCHEMA.md` load on demand rather than bloating root context.
   - **Sensors (Post-action):** `harness/verify.ps1` validates repository invariants (no orphan wiki files, no broken `[[wikilinks]]`, no LaTeX `.aux`/`.log` pollution in `resume/templates/`, valid JSON/CSV, no committed secrets).
   - **Memory Retention:** `harness/memory/lessons.md` records durable fixes, preferences, and verified tool behaviors.
3. **Andrej Karpathy LLM Wiki:**
   - `wiki/raw/` = immutable raw inputs (PDFs, JDs, old resumes).
   - `wiki/` = LLM-compiled markdown pages linked via `[[wikilinks]]`, cataloged in `wiki/index.md` and logged chronologically in `wiki/log.md`.

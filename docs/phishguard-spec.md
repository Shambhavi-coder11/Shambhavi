# PhishGuard — Product Spec & Non-Goals

> **Source of Truth Policy (Harness 2.0):** Code in `ai/phishguard/` is the single source of truth for exact schemas, route paths, and rule weights. Keep this doc concise and invariant-only so it never goes stale.

## Core Goal
Full-stack MERN web application (**PhishGuard** — *"Your First Line of Defence Against Phishing."*) for B.Tech CSE 3rd-year minor project.

## Functional Scope (Code Pointers)
- **Theme & Navigation:** Dark navy (`#12304A` / `#0B1F33`), cyan accent (`#00C2FF`), responsive pages (`Home`, `Scan URL`, `Scan History`, `Report Phishing`, `Learn`, `Login / Register`) -> `ai/phishguard/frontend/src/`
- **URL Scanner (Rule-Based v1):** String-only analysis (9 heuristic signals, deterministic `0–100` score, `0–29` Likely Safe / `30–59` Suspicious / `60–100` High Risk) -> `ai/phishguard/backend/services/urlAnalyzer.js`, `riskScoring.js`
- **Auth & Persistence:** `bcrypt` password hashing + `JWT` auth + MongoDB (`User`, `ScanHistory`, `PhishingReport`) -> `ai/phishguard/backend/models/`, `controllers/`, `middleware/`
- **Live DB Stats:** Real MongoDB counts (`0` when empty; never hardcoded/faked) -> `GET /api/scans/stats`
- **Reports:** Duplicate prevention + `status: "unverified"` default -> `POST /api/reports`, `GET /api/reports`
- **Learn Hub:** 7 interactive cybersecurity topics -> `ai/phishguard/frontend/src/data/learnTopics.js`

## Hard Non-Goals & Safety Rules
1. **Never fetch, visit, or execute** user-submitted URLs on the backend.
2. **Never use random scoring** or claim 100% phishing detection guarantee.
3. **Never treat HTTPS alone** as proof that a URL is safe.
4. **No ML model in v1** — keep `urlAnalyzer.js` modular (`featureVector` output) for future ML integration.
5. **Never auto-confirm** user-submitted phishing reports.
6. **Raw prompt archived at:** `My project/my_idea.txt`.

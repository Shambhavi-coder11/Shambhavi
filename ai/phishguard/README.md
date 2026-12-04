# PhishGuard — Phishing URL Detector

**Tagline:** *"Detect Suspicious Links. Browse with Confidence."*

PhishGuard is a beginner-friendly full-stack cybersecurity web application that inspects URLs using a transparent, deterministic rule-based heuristic engine and persists scan history and phishing reports in a local SQLite database.

> **Current Status (Stages 1–3 Complete):**
> PhishGuard v1 uses a **rule-based heuristic detector** (not machine learning yet). Machine learning integration is intentionally reserved for **Stage 4** after the core website, API, and SQLite persistence are tested and verified.

---

## Project Structure

```text
phishguard/
├── frontend/                  # Pure HTML5, CSS3, and Vanilla JavaScript
│   ├── index.html             # Home page (hero scanner, live SQLite stats, latest safe URL)
│   ├── scan.html              # Dedicated URL scanner page
│   ├── results.html           # Detailed scan results & rule-by-rule breakdown
│   ├── history.html           # Searchable & filterable SQLite scan history
│   ├── report.html            # Report phishing form + local review status queue
│   ├── learn.html             # 10 beginner-friendly phishing education guides
│   ├── about.html             # Architecture, limitations & ML roadmap
│   ├── css/styles.css         # Responsive dark-navy theme (Flexbox + CSS Grid)
│   ├── js/                    # Modular browser scripts (common, api, page controllers)
│   └── assets/logo.svg        # PhishGuard shield icon
├── backend/                   # Node.js + Express REST API + SQLite
│   ├── server.js              # Express app, Helmet security headers, static hosting
│   ├── package.json
│   ├── .env.example
│   ├── database/db.js         # SQLite setup (`node:sqlite`) with parameterized queries
│   ├── services/
│   │   ├── urlAnalyzer.js     # Pure string-based URL parser & lexical feature extractor
│   │   └── riskScoring.js     # Configurable heuristic rule weights & score classifier
│   ├── controllers/           # Scan, history, and report request handlers
│   ├── routes/                # REST route definitions
│   ├── middleware/            # Rate limiter & centralized error handler
│   └── tests/                 # Automated unit & API tests (`node --test`)
├── .gitignore
└── README.md
```

---

## How to Run Locally

### Prerequisites
- **Node.js** v22.5+ (uses Node's built-in `node:sqlite`, verified on Node v26.14.0).

### 1. Install Backend Dependencies
```powershell
cd backend
npm install
```
*(Note: If PowerShell blocks `npm` script execution on Windows, run `npm.cmd install`.)*

### 2. Optional Environment Configuration
Copy `backend/.env.example` to `backend/.env` if you want to customize `PORT`, `DB_PATH`, `CLIENT_ORIGIN`, or rate-limit settings. Defaults work out of the box with zero extra setup.

### 3. Run Automated Tests
```powershell
cd backend
npm test
```
*(Or `npm.cmd test` in Windows PowerShell.)*

### 4. Start the Application
```powershell
cd backend
npm start
```
Then open your browser to:
**http://localhost:5000**

---

## Implemented REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check and database mode |
| `GET` | `/api/stats` | Real SQLite counts and latest `Likely Safe` scan |
| `POST` | `/api/scan` | Validate, score, and save a URL scan |
| `GET` | `/api/history` | List scan history (`?search=` and `?classification=`) |
| `GET` | `/api/history/:id` | Retrieve full details of a single scan |
| `DELETE` | `/api/history/:id` | Delete a scan record |
| `POST` | `/api/reports` | Submit a phishing report (starts as `Pending Review`) |
| `GET` | `/api/reports` | List submitted phishing reports |
| `PATCH` | `/api/reports/:id/status` | Update report status (`Pending Review`, `Under Review`, `Verified Phishing`, `Dismissed`) |

---

## Security & Known Limitations

- **Never visits submitted URLs:** Both `urlAnalyzer.js` and `reportController.js` inspect URLs purely as strings. The server never fetches, resolves, or follows redirects on user-submitted links.
- **No false guarantees:** Results display *"This result is an automated risk assessment, not a guarantee of safety."* HTTPS, URL shorteners, or unusual domain names are treated as context signals, not standalone proof.
- **Single-user local development mode:** Scan history and reports do not yet require user accounts. Add authentication and per-user data isolation before deploying publicly.
- **No ML model yet (Stage 4):** The current detector is deterministic and rule-based.

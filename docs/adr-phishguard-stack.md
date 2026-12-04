# ADR-002: PhishGuard Stack, Hosting & Auth Flow Decisions

- **Status:** Accepted (`2026-12-03`)
- **Project Location:** `ai/phishguard/` (`backend/` + `frontend/`)

## Decisions
1. **MERN Stack (MongoDB + Express + React/Vite + Node.js):**
   - Matches exact backend folder contract (`server.js`, `config/db.js`, `models/`, `routes/`, `controllers/`, `middleware/`, `services/`) and beginner-friendly Fetch + JSON architecture.
2. **Hosting & Domain Strategy (Vercel/Render + MongoDB Atlas + Cloudflare Free DNS):**
   - **Frontend:** Vercel (auto-build React/Vite).
   - **Backend:** Express app structured with both `server.js` (local/Render) and `api/index.js` export (Vercel Serverless compatible) + `config/db.js` connection caching.
   - **Database:** MongoDB Atlas (Free M0 cluster).
   - **Domain & DNS:** Purchase domain via GoDaddy/BigRock, point nameservers to **Cloudflare Free DNS** (`A`/`CNAME` + SSL + DDoS protection). Cloudflare Workers is *not* used for the Express/Mongoose backend because Workers lacks native persistent TCP socket compatibility for standard Mongoose.
3. **Guest + Authenticated Scan Behavior:**
   - `POST /api/scan` supports both guests (returns full analysis immediately and updates global scan count if DB connected) and logged-in users (also binds `userId` so it appears in personal `ScanHistory`).
   - `GET /api/scans`, `GET /api/scans/:id`, `DELETE /api/scans/:id`, `POST /api/reports`, `GET /api/reports` require valid JWT (`authMiddleware`).
4. **Future ML Boundary:**
   - `urlAnalyzer.js` outputs a pure numeric/boolean `featureVector` separately from `riskScoring.js`, enabling a drop-in ML scorer in v2 without API contract changes.

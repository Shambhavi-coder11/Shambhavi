---
name: job-pipeline
description: Research Indore companies, match internships, prepare tailored 1-page resumes, and log applications honestly.
---
# Job & Internship Pipeline

1. Use `jobs/indore_companies.csv` as the master company tracker.
2. When user opens LinkedIn, Indeed, Naukri, or Gmail in Chrome, use the `browser` subagent to search relevant internships/fresher roles matching verified skills.
3. For each promising role:
   - Log skill gaps into `wiki/career/` and `study/progress.yaml` so the user can prepare for them.
   - Create a tailored 1-page `.tex` resume in `resume/tailored/` and compile it to `resume/output/`.
   - Draft personalized outreach using `jobs/outreach_templates/internship_cold_email.md` and present for user review before sending.
   - Record every application in `jobs/applications.csv`.
4. Never bypass CAPTCHAs, login walls, or send unreviewed bulk spam.

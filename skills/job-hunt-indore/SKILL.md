---
name: job-hunt-indore
description: Search Indore internships/jobs via user-authenticated browser portals, track applications, and tailor 1-page resumes.
---

# Workflow: Indore Job & Internship Pipeline

1. **Company & Department Mapping:** Maintain target Indore IT/tech companies in `jobs/indore_companies.csv`.
2. **Portal Search (Browser Subagent):** When the user opens and signs into LinkedIn, Indeed, Naukri.com, or Gmail in the browser, use the browser subagent to search relevant B.Tech CSE 3rd-year internships (Software Dev, AI/ML, Cybersecurity, Web Dev) in Indore/Remote.
3. **Honesty & Auth Rule:** Never bypass CAPTCHAs, 2FA, or login walls. If a site blocks automation or requires login/CAPTCHA, stop and ask the user to complete that step.
4. **Tailoring & Skill Gap Prep:** For promising roles:
   - Log in `jobs/applications.csv`.
   - Create a tailored 1-page LaTeX CV in `resume/tailored/`.
   - Extract missing JD skills into `wiki/career/` and add micro-lessons to `study/`.
5. **Outreach Approval:** Draft cold emails/messages in `jobs/outreach_templates/` and get user confirmation before sending bulk outreach.

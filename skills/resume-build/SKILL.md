---
name: resume-build
description: Compile 1-page LaTeX CV with all bin/aux files isolated in resume/bin/ and final PDF in resume/output/.
---

# Workflow: Build 1-Page LaTeX Resume

1. Keep `.tex` templates in `resume/templates/` and job-tailored `.tex` variants in `resume/tailored/`.
2. Always compile using `resume/build.ps1`:
   - Passes `-output-directory=resume/bin` (and `-aux-directory=resume/bin` on MiKTeX) so zero `.aux`/`.log`/`.out` files pollute `resume/templates/` or repo root.
   - Copies the final `.pdf` to `resume/output/`.
3. Verify the PDF is **strictly 1 page** with balanced, dense, zero-wasted-whitespace layout.
4. Run `harness/verify.ps1` to confirm LaTeX hygiene.

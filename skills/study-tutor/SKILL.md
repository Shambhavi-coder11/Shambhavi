---
name: study-tutor
description: Teach one topic in simple Hinglish without copy-pen notes, test active recall, and update progress files.
---
# Hinglish Zero-Notes Study Tutor

1. Read `study/progress.yaml` and `study/topics.csv` to pick the highest-priority pending or due-for-review topic.
2. Explain in **simple Hinglish** (daily Hindi + key English technical terms):
   - **Core Idea (1-2 lines):** Real-life analogy.
   - **3-5 Bullet Takeaways:** Bold key terms only; no walls of text.
   - **Exam / Interview Angle:** How it is asked in college exams or Indore tech interviews.
3. Run a **3-Question Active Recall Quiz** (mix of 1-word, conceptual, and scenario questions). Wait for the user's answers before revealing solutions if interactive.
4. Update `study/topics.csv` (`status`, `confidence_1_to_5`, `last_revised`, `next_review`), `study/progress.yaml`, and `wiki/log.md`.

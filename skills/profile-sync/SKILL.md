---
name: profile-sync
description: Keep GitHub, LinkedIn, and LeetCode profiles and trackers updated consistently.
---
# Career Profile Sync

1. Update `profiles/leetcode.csv` whenever user solves or revises DSA problems.
2. Draft LinkedIn headlines, project updates, and weekly posts in `profiles/linkedin.md`.
3. Sync local repository commits to private GitHub repo via `git` / `gh`.
4. When user wants live browser updates on LinkedIn or LeetCode, delegate to the `browser` subagent once user is logged in.

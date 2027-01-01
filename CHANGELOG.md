# Changelog

All notable changes to the Cedwyn blog worker.

## 1.10.2 — 2027-01-01

- Added an evidence-register fallback when the candidate pool is covered. The next uncovered `/research/evidence/` page is used. Pages for 1547, 1552 and FOI pages are excluded.
- Added `looseJSON()` (v1.10.1) to recover title, summary and body when the model reply is not strict JSON. Posts that failed strict parsing are kept instead of held.
- Post structured data and render image use the post image or the default image.
- Post `og:image` and `twitter:image` use the post image (`p.image || DEFAULT_IMG`), like JSON-LD and the render image. Index and non-post pages keep the `SHARE_IMG` card. Owner-directed, 1 Jan 2027.
- Kept the farm-card-image code from main.
- Docs in the same PR: added `agent.md`, updated `README.md`, and added rollback, preview status and dead-link triage to the audit note. Version stays 1.10.2.

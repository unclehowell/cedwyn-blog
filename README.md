# cedwyn-blog

Blog webapp for cedwyn.bucklerfamily.estate (split from unclehowell/cedwyn blog).

## Current state
- Staged release: v1.10.2. Draft PR #27 replaces stale PR #12 from `main`.
- Post `og:image` and `twitter:image` use the post image (`p.image || DEFAULT_IMG`), like JSON-LD and the render image. Index and non-post pages keep the `SHARE_IMG` card. Owner-directed, 1 Jan 2027.
- Preview status: non-production Pages preview for PR #27 at https://bcb854a6.cedwyn-274.pages.dev/blog/ (project `cedwyn`, environment preview, deployment `bcb854a6-885c-45a1-b349-b8113e554644`, branch `draft/worker-v1.10.2-replacement` set). Standard bucklerfamily.estate header/gauges/footer; all 11 image URLs return 200; checked at 1280 px and 390 px. Rollback: delete preview deployment `bcb854a6-885c-45a1-b349-b8113e554644`. No merge, deploy (production), publish, email or payment has been done.
- Dead-link and mirror fix proposal: issue #22 comment 8283277011.

## Release SOP (rigid)
- PR only. Update a pending PR in place; no parallel PR and no parallel preview redeploy while PR #27 is pending.
- Cloudflare preview to the owner before deploy. No deploy without one approval bundle.
- `CHANGELOG.md`, `README.md` and `agent.md` change in the same PR as the code.
- Merge, then rerelease with semver +0.0.1. Version stays `1.10.2`; no extra bump unless the scope changes.
- Auto-merge only after 4 hours idle. Any activity resets the timer.
- Rollback is a PR. See `agent.md`.
- No URL to the owner until it is live and rendered on apex and the github.io mirror.
- Report stamp: `seen-Freebuff-blog accept/incapable`.

Full SOP, rollback, preview status and dead-link triage: `agent.md`.

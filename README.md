# cedwyn-blog

Blog webapp for cedwyn.bucklerfamily.estate (split from unclehowell/cedwyn blog).

## Current state
- Staged release: v1.10.2. Draft PR #27 replaces stale PR #12 from `main`.
- Preview status: no Cloudflare preview deployed. No merge, deploy, publish, email or payment has been done.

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

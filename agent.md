# cedwyn-blog agent SOP

Rigid SOP for agents on this repo. Change only when the owner says so.

## Release rules
- PR only. Never merge, deploy, publish, send email or pay without one owner approval bundle.
- Change a pending PR in place. Do not open a parallel PR while a PR is pending.
- No parallel preview redeploy while a PR is pending.
- A Cloudflare preview goes to the owner before any deploy.
- `CHANGELOG.md`, `README.md` and `agent.md` change in the same PR as the code.
- Merge, then rerelease with semver +0.0.1. The staged version here stays `1.10.2`; no extra bump unless the scope changes.
- Auto-merge is allowed only after 4 hours idle. Any activity resets the timer.
- Rollback is a PR. State the rollback plan in the PR.
- Do not give a URL to the owner until it is live and rendered on the apex site and the github.io mirror.
- Suspected, not alleged: name what is unverified.
- PR #12 stays reported in the one approval bundle. Do not rebase it.
- Report every handoff with the stamp: `seen-Freebuff-blog accept/incapable`.

## Content and data rules
- Catalogue evidence only: Parcels A, B, A1 and C, plus root-title links. Everything else stays in the Kissed Frogs quarantine.
- Dashboard landing shows gauges and bars only. Text goes in the modal only.
- Proton Mail is never published.
- Never assign Tab.

## Muse and Muse Chats
- The Muse Chats API is unpublished and has no endpoint. Use the Muse messenger until it is published.
- When it is published, adopt it and add a WebMCP manifest in the Muse Chats API space.

## Current staged release: v1.10.2 (draft PR #27)
- Branch: `draft/worker-v1.10.2-replacement`, base `main`.
- Code: `worker/index.js` v1.10.1 and v1.10.2 changes, plus the owner-directed `og:image` change. Version in `section.json`: `1.10.2`.
- Post pages use the post image (`p.image || DEFAULT_IMG`) for `og:image` and `twitter:image`, like JSON-LD and the render image. Index and non-post pages keep the `SHARE_IMG` card. Owner-directed, 1 Jan 2027.
- No merge, deploy, publish, email, payment or preview has been done.
- Dead-link and mirror fixes go into PR #27 only if they are in scope. The fix proposal is on issue #22 (comment 8283277011).

## Preview status
- No Cloudflare preview is deployed for PR #27. On 1 Jan 2027 ~14:26 UTC the Cloudflare API refused to create `cedwyn-blog-pr27-preview` with error 10037: Workers Free limit of 100 Workers per account. No Worker was created, changed or deleted.
- A version preview on the production `cedwyn-blog` worker was not used. Its workers.dev subdomain and previews are disabled, and enabling them changes production config without owner approval.
- To unblock: free one preview Worker slot, approve a version preview on the production worker, or upgrade the account.
- Required before deploy: Cloudflare preview in PR #27, given to the owner, then the one approval bundle.
- The 1 Jan 2027 link check is a read-only read of live apex and mirror. It is not a preview of the PR code.

## Rollback
- Before merge: close PR #27. Nothing live changes.
- After merge, before deploy: open a revert PR for the merge commit and do not deploy.
- After deploy: open a rollback PR that reverts this release in `worker/index.js`, `section.json` and `CHANGELOG.md`, get the approval bundle, merge, then redeploy the previous worker. KV writes from the v1.10.2 fallback are additive; no KV rollback.
- Preview Worker rollback: delete the preview Worker. No preview Worker exists for PR #27 (blocked by the Workers Free limit).
- Never force-push or rewrite branch history.

## Link check and dead-link triage
- Full table and fix proposal: `audits/2026-12-31-worker-v1.10.2-replacement.md`.
- 1 Jan 2027 ~04:16 UTC read-only: apex `/blog/` 8 of 24 links return 200 and 16 return 404. Mirror `/public/` all 15 links return 404 on github.io. Doubled `/blog/blog/` prefix is gone.
- None of these faults come from the v1.10.2 diff. They are out of scope for PR #27 and are proposed on issue #22 (comment 8283277011; earlier inventory 8272938381).
- No URL to the owner until the links render on apex and mirror.

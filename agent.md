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
- No merge, publish, email or payment has been done. The non-production Pages preview in 'Preview status' exists for owner review only.
- Dead-link and mirror fixes go into PR #27 only if they are in scope. The fix proposal is on issue #22 (comment 8283277011).

## Preview status
- Non-production Pages preview for PR #27 (owner-directed, 1 Jan 2027): https://bcb854a6.cedwyn-274.pages.dev/blog/
- Deployment ID: `bcb854a6-885c-45a1-b349-b8113e554644` (short `bcb854a6`), project `cedwyn` (`cedwyn-274.pages.dev`), environment `preview`, branch `draft/worker-v1.10.2-replacement` (branch parameter set), commit `7753ae6`. Created 1 Jan 2027 18:03:49 UTC.
- The preview serves `audits/pr27-preview/*` from the PR branch commit `7753ae68460afad7e20755445ecb298e1d685605` through a preview-only `_worker.js` (Direct Upload, `x-robots-tag: noindex`). The 39 KB rendered page was too large for inline asset upload, so the preview worker reads the committed raw artifacts. No production asset or worker changed.
- Standard shell: top `ghf-ui` bar, navigation shell markup (`cw-slotnav`, hidden on desktop), `header.head`, `.gauges` with `.gauge .n/.q/.bar i` bars, `main#blog-main`, `footer.foot`, ghf agent footer. All image and script URLs are absolute on `https://bucklerfamily.estate` (200 direct, no 302).
- Images fixed (previously 404 or 302): post 1 hero -> `/nft-art/art/nfa-0041-t.webp`; 1974 -> `/ebooks/covers/great-house-farm-wiki-0.2.1.jpg`; 46 records -> `/ebooks/covers/words-on-the-record-0.1.0.jpg`; courts -> `/nft-art/art/nfa-0016-t.webp`; wayback -> `/nft-art/art/nfa-0018-t.webp`; 1000 cuts -> `/nft-art/art/nfa-0022-t.webp`. Default/share `og:image` -> `https://bucklerfamily.estate/_cedwyn/og/share-blog-c584deb6.jpg`; favicon data-URI + `/favicon.ico`; feed enclosures use `postImage(p)`.
- Verified externally on https://bcb854a6.cedwyn-274.pages.dev/blog/: `/blog/` 200 39,449 B, `/blog/feed.json` 200 19,308 B, post `/blog/p/1824-the-first-record-that-names-the-house/` 200 36,262 B, all byte-identical to the committed artifacts; `/blog` 301 to `/blog/`; every response has `x-robots-tag: noindex`. All 11 image URLs and 19 script/asset URLs return 200.
- Visual check at 1280 px and 390 px: header, gauges, cards, footer render; all 10 index images and 2 post images load after scroll (all `loading="lazy"`); no horizontal overflow.
- Rollback (delete deployment): delete preview deployment `bcb854a6-885c-45a1-b349-b8113e554644` in project `cedwyn` (or `wrangler pages deployment delete bcb854a6-885c-45a1-b349-b8113e554644 --project-name cedwyn`). Also delete the superseded preview deployment `cdf13025-2160-4d12-8827-988d6e301108`.
- Production untouched: canonical deployment `fbe2e287-7f3f-4b1c-9ff6-98f107f7608b`; Pages `/blog/` 42,421 B, Pages `/blog/feed.json` 464,847 B, live `/blog/` 44,712 B. Earlier incident (PR #27 comment 8284705009): accidental production deployment `9ec73a7a` was rolled back to `fbe2e287` and deleted.
- The 1 Jan 2027 link check is a read-only read of live apex and mirror. It is not a preview of the PR code.

## Rollback
- Before merge: close PR #27. Nothing live changes.
- After merge, before deploy: open a revert PR for the merge commit and do not deploy.
- After deploy: open a rollback PR that reverts this release in `worker/index.js`, `section.json` and `CHANGELOG.md`, get the approval bundle, merge, then redeploy the previous worker. KV writes from the v1.10.2 fallback are additive; no KV rollback.
- Preview rollback: delete preview deployment `bcb854a6-885c-45a1-b349-b8113e554644` in Pages project `cedwyn`. No preview Worker exists.
- Never force-push or rewrite branch history.

## Link check and dead-link triage
- Full table and fix proposal: `audits/2026-12-31-worker-v1.10.2-replacement.md`.
- 1 Jan 2027 ~04:16 UTC read-only: apex `/blog/` 8 of 24 links return 200 and 16 return 404. Mirror `/public/` all 15 links return 404 on github.io. Doubled `/blog/blog/` prefix is gone.
- None of these faults come from the v1.10.2 diff. They are out of scope for PR #27 and are proposed on issue #22 (comment 8283277011; earlier inventory 8272938381).
- No URL to the owner until the links render on apex and mirror.

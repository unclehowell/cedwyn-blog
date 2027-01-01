# Changelog

All notable changes to the Cedwyn blog worker.

## 1.10.2 — 2027-01-01

- Added an evidence-register fallback when the candidate pool is covered. The next uncovered `/research/evidence/` page is used. Pages for 1547, 1552 and FOI pages are excluded.
- Added `looseJSON()` (v1.10.1) to recover title, summary and body when the model reply is not strict JSON. Posts that failed strict parsing are kept instead of held.
- Post structured data and render image use the post image or the default image.
- Post `og:image` and `twitter:image` use the post image (`p.image || DEFAULT_IMG`), like JSON-LD and the render image. Index and non-post pages keep the `SHARE_IMG` card. Owner-directed, 1 Jan 2027.
- Kept the farm-card-image code from main.
- Docs in the same PR: added `agent.md`, updated `README.md`, and added rollback, preview status and dead-link triage to the audit note. Version stays 1.10.2.

## 1.10.2 — PR #27 preview (not released, 1 Jan 2027)

- Worker page rebuilt with the standard bucklerfamily.estate shell: top bar, navigation shell, `header.head`, `.gauges` with `.gauge .n/.q/.bar i` bars, `main#blog-main`, `footer.foot` and ghf agent footer. All image and script URLs are absolute on `https://bucklerfamily.estate`.
- Fixed all broken images (6 URLs were 404 or 302): post 1 hero `nfa-0041-t.webp`, 1974 `great-house-farm-wiki-0.2.1.jpg`, 46 records `words-on-the-record-0.1.0.jpg`, courts `nfa-0016-t.webp`, wayback `nfa-0018-t.webp`, 1000 cuts `nfa-0022-t.webp`. Default/share `og:image` `_cedwyn/og/share-blog-c584deb6.jpg`; favicon data-URI + `/favicon.ico`; feed enclosures use `postImage(p)`.
- Non-production preview deployment `bcb854a6-885c-45a1-b349-b8113e554644` (Pages project `cedwyn`, environment `preview`, branch `draft/worker-v1.10.2-replacement`, commit `7753ae6`) at https://bcb854a6.cedwyn-274.pages.dev/blog/. Rollback: delete that deployment. Production unchanged.
- Docs: recorded preview deployment ID, rollback and verification in `agent.md`, `README.md`, `CHANGELOG.md` and the audit note.

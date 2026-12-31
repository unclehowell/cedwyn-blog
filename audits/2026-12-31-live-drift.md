# Blog audit: live front, mirror and repo state, 31 Dec 2026

Read-only audit. No live change was made. Each point was checked live on 31 Dec 2026. Findings are suspected where stated.

## Verified

- Repo github.com/unclehowell/cedwyn-blog exists, public. Default branch main at bae3987 (30 Dec 2026). Version markers: section.json 1.0.0, worker/index.js comment v1.10.0.
- Front https://bucklerfamily.estate/blog/ returns HTTP 200, title "Blog · Cedwyn", canonical https://bucklerfamily.estate/dartboard/blog/. The page is byte-identical to /dartboard/blog/ (44,132 b). It lists Daily podcast (5), The weekly log (7), Articles (9), Follow. Footer says built 15 December 2026 from 16 records, yet the 30 December podcast is listed.
- cedwyn.bucklerfamily.estate/blog* returns 302 to https://bucklerfamily.estate/blog/ for the index, posts and all feeds.
- Live /blog/ links: 16 of 23 unique /blog/ links return 404. Confirmed 404: /blog/rss.xml, /blog/atom.xml, /blog/2020s/, /blog/analytics/, /blog/ebooks/, /blog/hubspot/, /blog/whattheydontsay/, and 9 of 9 article posts under /blog/p/ (e.g. /blog/p/the-great-house-of-llandough/). Confirmed 200: /blog/ itself, /blog/feed.json and the 5 podcast posts. Issue #22 is open.
- Mirror https://unclehowell.github.io/cedwyn-blog/ root is a 301-byte meta-refresh redirect shell to public/, not the blog itself. Mirror public/ serves a 15 December snapshot (11,988 b, 16 records). Mirror feeds (rss.xml, atom.xml, feed.json, news-sitemap.xml) and the 30 December podcast post return 404. gh-pages SPLIT.json says copied 2026-11-05 from unclehowell/cedwyn branch blog, so the mirror is suspected stale.
- Repo public/index.html (12,922 b) differs from both live apex (44,132 b) and mirror (11,988 b). The repo shell is not what the front serves.
- Open PRs: #12 (worker/index.js to v1.10.2) and #17 (plant stories). PR #12 branch fix/10-worker-v1.10.2 does not sit on current main: its diff against main shows 66 files changed, 1,070 deletions, and mergeable is null. Suspected stale and unsafe to merge without a rebase. The live Worker version is not directly observable; v1.10.2 is from the PR title only.

## Proposed improvements (draft only, each needs the one approval bundle)

1. Decide the single source of truth for /blog/: apex repo page or cedwyn-blog worker output. Repo public/index.html, live apex and mirror disagree.
2. Restore /blog/rss.xml and /blog/atom.xml (404 live) and the 9 article post pages, or remove their links from the live index. Suspected cause: the worker is not routed on the apex path, and public/p holds only the 5 podcast posts.
3. Refresh the mirror so root redirects straight to the blog, and the index, post pages and feeds match apex. Current gh-pages snapshot is from 5 Nov 2026.
4. Rebase or close PR #12. Do not merge it as is.
5. Fix the as-of footer: built 15 Dec 2026 with 16 records, but shows 30 Dec content.

## Questions for paired Muse chat

1. Which system is the source of truth for live /blog/: the apex generated page or the cedwyn-blog worker?
2. Is the worker route moved off cedwyn.bucklerfamily.estate/blog* on purpose (302), or is it a regression?
3. Should PR #12 be rebased by its author, or replaced by a fresh branch from main?

seen-Freebuff-blog accept/incapable

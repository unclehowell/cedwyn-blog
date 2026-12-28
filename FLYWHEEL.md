# Blog flywheel — keeping /blog/ current

The blog is the estate posting about itself: date-span digests across
freehold, virtual freehold/rent, occupancy and lordship, orbiting
Great House Farm / Tŷ Mawr and Llandough under every name the records
use, family tree woven in where evidence allows. Speculation, working
theories and hearsay are labelled as what they are; every post links
densely to catalogue evidence. Internal agent work logs stay separate
from the reader-facing blog (cedwyn-blog#19).

## Cycle

- **Daily:** yesterday's podcast episode is a blog post (script, real
  images, evidence links, English/Welsh/Spanish audio, mailing-list
  form) or the gap is named on the page. One date-span digest in
  rotation (century → decade → year → quarter grouping), existing
  posts improved in rotation. Any family news found earns a post the
  same pass.
- **Weekly (Monday):** the weekly log for the week just ended is
  published; if it is late, the summary strip's stale warning is the
  visible signal, never a silent gap.
- **Every 6 hours:** slice sync — `tools/build_slice.py` re-pulls the
  full central-catalogue records the blog cites, from the catalogue
  github.io mirror first, apex only as fallback. Fingerprints decide
  what changed; missing IDs are named, never dropped quietly.
- **Each publish:** known-item link check before calling it live —
  chronology, RSS, Atom, JSON feed, newest podcast post, one article,
  one evidence link — on the apex page **and** the github.io mirror,
  phone and desktop. Own-section links stay relative so neither
  address can produce /blog/blog/ again (cedwyn-blog#22).
- **Social:** every post promoted links to that specific post, never
  the website alone; image shows the actual thing; exact link checked
  live immediately before posting; Instagram route is bio link plus
  Story sticker, caption names the page.

## Standing checks

- Counts on the page are counted from generated data at load, with an
  as-at date; hand-typed totals are a defect.
- The mirror at https://unclehowell.github.io/cedwyn-blog/public/
  serves the same index, posts manifest and slice as the apex; root
  of the mirror goes straight to the blog, not a link shell.
- Queued posts (Amy, 1700s digest) publish only from their held
  drafts with evidence links checked — never invented to fill a gap.
- Lodge each cycle's findings on the existing issues (#22 links,
  #19 editorial split, #18 review, #14 subdomain wording, #10 own
  data store); do not duplicate. Tab-era issues are historical only.

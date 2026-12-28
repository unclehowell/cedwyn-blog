#!/usr/bin/env python3
"""Make the blog index work at the apex, on the mirror, and anywhere else.

Live fault found 27 Dec 2026: links written as /blog/... resolve under
/blog/blog/... at https://bucklerfamily.estate/blog/ (chronology and
RSS both 404), and point off-mirror on github.io. Own-section links
become relative; the canonical becomes the apex address; links to
sibling webapps become absolute apex addresses so they still work
from the mirror.

Usage: fix_links.py public/index.html [--check]
"""
import re, sys
from pathlib import Path

APEX = "https://bucklerfamily.estate"


def fix(html):
    # canonical / og:url on the retired subdomain -> apex
    html = html.replace("https://cedwyn.bucklerfamily.estate/blog/", APEX + "/blog/")
    # own-section absolute paths -> relative (works at /blog/ and on the mirror)
    html = re.sub(r'((?:href|src)=")/blog/', r"\1", html)
    html = re.sub(r"((?:href|src)=')/blog/", r"\1", html)
    # sibling webapps: root-relative -> absolute apex (mirror-safe)
    html = re.sub(r'((?:href|src)=")/([a-z0-9-]+/)', r"\1" + APEX + r"/\2", html)
    return html


if __name__ == "__main__":
    path = Path(sys.argv[1])
    before = path.read_text(encoding="utf-8")
    after = fix(before)
    if "--check" in sys.argv:
        bad = re.findall(r'(?:href|src)="/blog/', after)
        print("remaining /blog/ links:", len(bad))
        sys.exit(1 if bad else 0)
    path.write_text(after, encoding="utf-8")
    print(f"{path}: changed={before != after}")

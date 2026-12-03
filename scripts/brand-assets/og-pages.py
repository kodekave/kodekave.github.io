#!/usr/bin/env python3
"""Draw the link-preview card for the home page, every page and every post.

    public/images/og-card.jpg       1200 x 630, the home page and any page
                                    without a card of its own
    public/images/og/<key>.jpg      1200 x 630, one per page and post

where <key> is the page's path with the slashes made dashes: /about is
`about`, /blog/some-post is `blog-some-post`. `buildMetadata` in src/lib/seo.ts
looks for that file when the site is built, and falls back to the shared card
when there is none, so a post published later still has a preview.

Each card is the site's Day page: its paper, the Kompound mark, the page's own
heading and the Lorenz cloud from the home page (cloud.webp, captured from the
live canvas). They are drawn by headless Chrome from page-card.html.tmpl with
the fonts in public/fonts, through `render` in build.py:

    python3 scripts/brand-assets/og-pages.py

Needs Pillow and Google Chrome (see build.py). When you add a post, run it again
and commit the new card. When a card that is already live changes, bump the `?v=`
on its URL (src/lib/site.ts, src/lib/seo.ts and the pages in public/), or
LinkedIn and others keep showing the old picture.
"""
import html
import re
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build import HERE, ROOT, render  # noqa: E402

OUT = ROOT / "public/images/og"
FONTS = ROOT / "public/fonts"

# The home card carries the home page's own opening lines.
HOME_TITLE = "Hey.<br>This is Kompound HQ.<br>Welcome."
HOME_SUB = "I’m KK. I question everything."

# The pages and their cards: path -> (label, the page's own heading).
PAGES = {
    "/about": ("About", "A founder’s-office operator across four countries."),
    "/work": ("Ventures", "4 ventures, 4 countries."),
    "/research": ("Research", "Research and projects."),
    "/blog": ("Writing", "Notes from the founder’s office."),
    "/services": ("Services", "How it works."),
    "/journey": ("Journey", "The journey."),
    "/bookshelf": ("Bookshelf", "What’s on the shelf."),
    "/founders-office-guide": ("Reference guide", "What is a founder’s office?"),
    "/cross-border-operations": ("Reference guide", "Cross-border startup operations"),
    "/fractional-coo-vs-founders-office": (
        "Reference guide",
        "Fractional COO vs founder’s office vs chief of staff",
    ),
}


def key_of(path: str) -> str:
    return path.strip("/").replace("/", "-")


def posts() -> list[tuple[str, str, str]]:
    """(slug, title, date) of each published post."""
    found = []
    for md in sorted((ROOT / "content/posts").glob("*.md")):
        if md.name.startswith("_"):
            continue
        head = md.read_text().split("---")[1]
        field = lambda name: re.search(rf'^{name}:\s*"?(.*?)"?\s*$', head, re.M)
        if not re.search(r"^published:\s*true", head, re.M):
            continue
        found.append((md.stem, field("title").group(1).replace('\\"', '"'), field("date").group(1)))
    return found


def title_size(title: str) -> int:
    n = len(title)
    return 84 if n <= 30 else 72 if n <= 46 else 64 if n <= 64 else 56


def card(out: Path, *, label: str, title: str, sub: str, kind: str) -> None:
    """Render one card. `title` is HTML; the other strings are plain text."""
    img = render(
        "page-card.html.tmpl",
        (1200, 630),
        {
            "CORMORANT": FONTS / "cormorant-garamond-latin.woff2",
            "MANROPE": FONTS / "manrope-latin.woff2",
            "COURIER": FONTS / "courier-prime-latin.woff2",
            "CLOUD": HERE / "cloud.webp",
            "LOGO": ROOT / "public/brand/kompound-logo-day.svg",
            "LABEL": html.escape(label),
            "TITLE": title,
            "TITLE_PX": str(title_size(title)),
            "SUB": html.escape(sub),
            "KIND": kind,
        },
        scale=2,
    )
    img.convert("RGB").save(out, quality=90, optimize=True, progressive=True)
    print("wrote", out.relative_to(ROOT))


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    card(ROOT / "public/images/og-card.jpg", label="", title=HOME_TITLE, sub=HOME_SUB, kind="home")

    cards = [(path, label, title) for path, (label, title) in PAGES.items()]
    for slug, title, when in posts():
        y, m, d = (int(x) for x in when.split("-"))
        label = "Writing · " + date(y, m, d).strftime("%b %-d, %Y")
        cards.append((f"/blog/{slug}", label, title))

    for path, label, title in cards:
        card(OUT / f"{key_of(path)}.jpg", label=label, title=html.escape(title), sub="Komal Kedarnath", kind="page")


if __name__ == "__main__":
    main()

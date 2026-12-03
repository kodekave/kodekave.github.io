#!/usr/bin/env python3
"""Regenerate the favicon, and the renderer the share cards use.

The images are drawn as small HTML pages (the *.html.tmpl files beside these
scripts) and rendered by headless Chrome. To restyle one, edit its template and
run its script again.

    python3 scripts/brand-assets/build.py

Writes:
    src/app/favicon.ico          16, 32, 48 and 256 px, a 3D wireframe K drawn
                                 separately for each size

The link-preview cards are og-pages.py, which reuses `render` below.

Needs Pillow (python3 -m pip install pillow) and Google Chrome. Set CHROME to
use a different binary. Chrome is run with a throwaway profile so it never
touches a running browser.
"""
import os
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
CHROME = os.environ.get(
    "CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
)


def render(
    template: str,
    size: tuple[int, int],
    values: dict[str, "Path | str"],
    scale: int = 1,
) -> Image.Image:
    """Render a template at `size` CSS pixels, `scale` times over, then scale
    the result back down to `size` so thin lines are properly anti-aliased."""
    html = (HERE / template).read_text()
    for key, value in values.items():
        # A Path becomes a file:// URL (fonts, images); a string goes in as is.
        text = value.resolve().as_uri() if isinstance(value, Path) else value
        html = html.replace("{{" + key + "}}", text)
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "page.html"
        shot = Path(tmp) / "shot.png"
        page.write_text(html)
        subprocess.run(
            [
                CHROME,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                f"--force-device-scale-factor={scale}",
                f"--user-data-dir={tmp}/profile",
                f"--window-size={size[0]},{size[1]}",
                "--default-background-color=00000000",
                "--virtual-time-budget=6000",
                f"--screenshot={shot}",
                page.as_uri(),
            ],
            check=True,
            capture_output=True,
        )
        img = Image.open(shot).convert("RGBA").crop((0, 0, size[0] * scale, size[1] * scale))
        if scale > 1:
            img = img.resize(size, Image.LANCZOS)
        return img


def main() -> None:
    # The favicon is a 3D wireframe K, drawn as a CAD viewport (see the
    # template). Detail has to follow the size: the full view with grid, axes
    # and vertex grips at 256 px; every edge at 48; no hidden lines at 32; and
    # at 16 px only a bold front outline with a fainter back outline, because
    # anything more turns to mush. THEME is "dark" (yellow lines on the ink) or
    # "light" (ink lines on the yellow).
    theme = "dark"
    weights = [("6", 3, [256]), ("10", 2, [48]), ("17", 1, [32]), ("34", 0, [16])]
    frames: dict[int, Image.Image] = {}
    for stroke, detail, sizes in weights:
        art = render(
            "favicon.html.tmpl",
            (512, 512),
            {"THEME": theme, "STROKE": stroke, "DETAIL": str(detail)},
        )
        for size in sizes:
            frames[size] = art.resize((size, size), Image.LANCZOS)
    frames[256].save(
        ROOT / "src/app/favicon.ico",
        format="ICO",
        sizes=[(n, n) for n in sorted(frames)],
        append_images=[frames[n] for n in sorted(frames) if n != 256],
    )
    print("Wrote src/app/favicon.ico")


if __name__ == "__main__":
    main()

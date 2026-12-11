#!/usr/bin/env python3
"""Generate premium 1600x900 article thumbnail artwork from frontmatter.

Renders the exact S$500k hero artwork system (the hand-built
optimise-500k-cash-singapore.png, which this script skips unless
--all is passed) for every other article:

  navy gradient, left-aligned at x=110
  gold dash + gold caps topical eyebrow   (thumbnailEyebrow)
  white two-line hook                     (thumbnailHook, \\n = line break)
  sage contents sub-line                  (thumbnailSubline)
  emerald filled pill, labelled figure    (thumbnailPill)
  small qualifier note, bottom-left       (thumbnailNote)
  "my money decoder" wordmark, bottom-right (decoder in emerald)
  emerald "S$" disc + faint concentric arcs, top-right

Copy lives in article frontmatter so the baked-in text and the MDX
record cannot drift. Deterministic, code-built, no AI imagery.
Fonts: DejaVu Sans (Bold/Regular) — wider letterforms than the
Manrope/Inter-style 500k original; sizes auto-fit to the same
measure so nothing truncates.
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
W, H = 1600, 900
X = 110  # left margin, as on the 500k hero
NAVY_TOP = (16, 35, 62)     # #10233E
NAVY_BOT = (10, 24, 44)     # #0A182C
IVORY = (247, 246, 241)     # #F7F6F1
GOLD = (197, 166, 106)      # #C5A66A
EMERALD = (24, 134, 91)     # #18865B
EMERALD_LT = (74, 199, 148)  # wordmark "decoder"
SAGE = (220, 233, 225)      # #DCE9E1
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def field(fm, key):
    m = re.search(rf'^{key}:\s*"(.*)"\s*$', fm, re.M)
    if not m:
        raise SystemExit(f"missing {key}")
    return m.group(1).replace("\\n", "\n").replace('\\"', '"')


def fit(draw, text, path, start, max_w, floor=24):
    """Largest font size <= start at which text fits max_w."""
    size = start
    while size > floor:
        font = ImageFont.truetype(path, size)
        if draw.textlength(text, font=font) <= max_w:
            return font, size
        size -= 2
    return ImageFont.truetype(path, floor), floor


def tracked_width(draw, text, font, tracking):
    return sum(draw.textlength(c, font=font) + tracking for c in text) - tracking


def draw_tracked(draw, xy, text, font, fill, tracking):
    x, y = xy
    for c in text:
        draw.text((x, y), c, font=font, fill=fill)
        x += draw.textlength(c, font=font) + tracking
    return x - tracking


def render(copy, out):
    img = Image.new("RGB", (W, H), NAVY_TOP)
    d = ImageDraw.Draw(img, "RGBA")
    for y in range(H):  # vertical navy gradient, sampled from 500k hero
        t = y / (H - 1)
        d.line([(0, y), (W, y)],
               fill=tuple(round(NAVY_TOP[i] + (NAVY_BOT[i] - NAVY_TOP[i]) * t)
                          for i in range(3)))

    # faint concentric arcs + emerald S$ disc, top-right
    cx, cy, r = 1492, 158, 64
    for ar in (430, 310, 190):
        d.ellipse([cx - ar, cy - ar, cx + ar, cy + ar],
                  outline=GOLD + (52,), width=2)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=EMERALD)
    f_disc = ImageFont.truetype(BOLD, 50)
    d.text((cx, cy), "S$", font=f_disc, fill=IVORY, anchor="mm")

    # gold dash + gold caps eyebrow
    d.rectangle([X, 92, X + 105, 104], fill=GOLD)
    eyebrow = copy["thumbnailEyebrow"].upper()
    size = 37
    while size > 26:
        f_eye = ImageFont.truetype(BOLD, size)
        if tracked_width(d, eyebrow, f_eye, 2) <= 1180:
            break
        size -= 1
    draw_tracked(d, (X, 128), eyebrow, f_eye, GOLD, 2)

    # white hook: explicit lines, auto-fit to the 500k measure
    lines = copy["thumbnailHook"].split("\n")
    size = 116
    while size > 60:
        f_hook = ImageFont.truetype(BOLD, size)
        if max(d.textlength(l, font=f_hook) for l in lines) <= 1220:
            break
        size -= 4
    y = 232
    for line in lines:
        d.text((X, y), line, font=f_hook, fill=IVORY)
        y += int(size * 1.1)

    # sage contents sub-line
    f_sub, _ = fit(d, copy["thumbnailSubline"], REG, 40, 1240)
    d.text((X, 548), copy["thumbnailSubline"], font=f_sub, fill=SAGE)

    # emerald filled pill with labelled figure
    f_pill, _ = fit(d, copy["thumbnailPill"], BOLD, 45, 1150)
    pw = d.textlength(copy["thumbnailPill"], font=f_pill) + 88
    d.rounded_rectangle([X, 632, X + pw, 720], radius=44, fill=EMERALD)
    d.text((X + 44, 676), copy["thumbnailPill"], font=f_pill,
           fill=IVORY, anchor="lm")

    # qualifier note bottom-left; wordmark bottom-right, same baseline
    f_note, _ = fit(d, copy["thumbnailNote"], REG, 34, 980)
    d.text((X, 786), copy["thumbnailNote"], font=f_note, fill=SAGE)
    f_word = ImageFont.truetype(BOLD, 38)
    right = W - X
    w_dec = d.textlength("decoder", font=f_word)
    w_my = d.textlength("my money ", font=f_word)
    d.text((right - w_dec - w_my, 782), "my money ", font=f_word, fill=IVORY)
    d.text((right - w_dec, 782), "decoder", font=f_word, fill=EMERALD_LT)

    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, optimize=True)
    print(out.relative_to(ROOT), f"{W}x{H}", out.stat().st_size // 1024, "KB")


def main():
    for mdx in sorted((ROOT / "content/articles").glob("*.mdx")):
        fm = mdx.read_text().split("---")[1]
        hero = field(fm, "heroImage")
        if "optimise-500k" in hero and "--all" not in sys.argv:
            print("skip (hand-built 500k hero):", hero)
            continue
        copy = {k: field(fm, k) for k in
                ("thumbnailEyebrow", "thumbnailHook", "thumbnailSubline",
                 "thumbnailPill", "thumbnailNote")}
        render(copy, ROOT / "public" / hero.lstrip("/"))


if __name__ == "__main__":
    main()

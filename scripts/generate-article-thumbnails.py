#!/usr/bin/env python3
"""Generate premium 1600x900 article thumbnail artwork from frontmatter.

Reads thumbnailHook / thumbnailPill / thumbnailNote + heroImage from
content/articles/*.mdx and renders navy/ivory/gold/emerald graphics
legible at 320px card width. Graphic only — no faces/identity.
Skips the S$500k thumbnail unless --all is passed.
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
NAVY = (16, 35, 62)
NAVY2 = (24, 54, 92)
IVORY = (247, 246, 241)
GOLD = (197, 166, 106)
EMERALD = (24, 134, 91)
SAGE = (220, 233, 225)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def field(fm, key):
    m = re.search(rf'^{key}:\s*"(.*)"\s*$', fm, re.M)
    if not m:
        raise SystemExit(f"missing {key}")
    return m.group(1).replace("\\n", "\n").replace('\\"', '"')


def wrap(draw, text, font, max_w):
    lines = []
    for para in text.split("\n"):
        words, cur = para.split(), ""
        for w in words:
            trial = f"{cur} {w}".strip()
            if draw.textlength(trial, font=font) <= max_w or not cur:
                cur = trial
            else:
                lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
    return lines


def render(hook, pill, note, out):
    W, H = 1600, 900
    img = Image.new("RGB", (W, H), NAVY)
    d = ImageDraw.Draw(img, "RGBA")
    for y in range(H):  # vertical navy gradient
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(NAVY[i] + (NAVY2[i] - NAVY[i]) * t) for i in range(3)))
    # decorative rings, right side
    for r, a in [(420, 46), (320, 60), (220, 80)]:
        d.ellipse([W - 260 - r, H // 2 - r, W - 260 + r, H // 2 + r], outline=GOLD + (a,), width=3)
    d.ellipse([W - 330, H // 2 - 70, W - 190, H // 2 + 70], fill=EMERALD + (210,))
    f_mark = ImageFont.truetype(BOLD, 34)
    d.text((96, 84), "MYMONEYDECODER", font=f_mark, fill=GOLD)
    d.rectangle([96, 140, 216, 148], fill=GOLD)
    # hook, auto-fit
    size = 118
    while size > 64:
        f = ImageFont.truetype(BOLD, size)
        lines = wrap(d, hook, f, 1080)
        if len(lines) <= 3 and max(d.textlength(l, font=f) for l in lines) <= 1080:
            break
        size -= 8
    y = 210
    for line in lines:
        d.text((96, y), line, font=f, fill=IVORY)
        y += int(size * 1.12)
    # emerald pill
    f_pill = ImageFont.truetype(BOLD, 44)
    pw = d.textlength(pill, font=f_pill) + 72
    py = max(y + 36, 620)
    d.rounded_rectangle([96, py, 96 + pw, py + 84], radius=42, fill=EMERALD)
    d.text((132, py + 18), pill, font=f_pill, fill=IVORY)
    f_note = ImageFont.truetype(REG, 32)
    d.text((96, py + 112), note, font=f_note, fill=SAGE)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, optimize=True)
    print(out.relative_to(ROOT), out.stat().st_size // 1024, "KB")


def main():
    for mdx in sorted((ROOT / "content/articles").glob("*.mdx")):
        fm = mdx.read_text().split("---")[1]
        hero = field(fm, "heroImage")
        if "optimise-500k" in hero and "--all" not in sys.argv:
            continue
        render(field(fm, "thumbnailHook"), field(fm, "thumbnailPill"),
               field(fm, "thumbnailNote"), ROOT / "public" / hero.lstrip("/"))


if __name__ == "__main__":
    main()

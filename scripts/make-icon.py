# SPDX-License-Identifier: Apache-2.0
"""Draw the Hourmark mark as a square PNG for listings (AKINDO, GitHub social).

The mark is a day as a ring of 24 hour ticks, the matched hours in solar amber,
the same geometry as web/src/components/Brand.tsx. Drawn at 4x and downsampled
so the round caps stay smooth. Colours come from brand.md (dark theme).

Usage: python -I scripts/make-icon.py OUT.png [SIZE]
"""

import math
import sys

from PIL import Image, ImageDraw

INK = (15, 27, 45, 255)        # --ink light / page in dark
TICK_OFF = (58, 75, 99, 255)   # unmatched tick on ink
SOLAR = (229, 169, 58, 255)    # --solar dark
PAPER = (246, 244, 239, 255)   # --paper light
MATCHED = set(range(8, 15))    # 08:00 to 14:59, as in Brand.tsx
SCALE = 4


def draw(size: int) -> Image.Image:
    big = size * SCALE
    img = Image.new("RGBA", (big, big), INK)
    pen = ImageDraw.Draw(img)
    centre = big / 2
    inner, outer = big * 0.235, big * 0.385   # a circular crop at 0.5 keeps every tick
    width = round(big * 0.036)
    for hour in range(24):
        angle = hour / 24 * math.tau - math.pi / 2
        start = (centre + inner * math.cos(angle), centre + inner * math.sin(angle))
        end = (centre + outer * math.cos(angle), centre + outer * math.sin(angle))
        colour = SOLAR if hour in MATCHED else TICK_OFF
        pen.line([start, end], fill=colour, width=width)
        for x, y in (start, end):   # round caps
            r = width / 2
            pen.ellipse([x - r, y - r, x + r, y + r], fill=colour)
    hub = big * 0.075
    pen.ellipse([centre - hub, centre - hub, centre + hub, centre + hub], fill=PAPER)
    return img.resize((size, size), Image.LANCZOS)


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: make-icon.py OUT.png [SIZE]")
    size = int(sys.argv[2]) if len(sys.argv) > 2 else 512
    if not 16 <= size <= 4096:
        sys.exit("size must be between 16 and 4096")
    draw(size).save(sys.argv[1], optimize=True)


if __name__ == "__main__":
    main()

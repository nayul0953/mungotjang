"""Bori 4-frame walk preview.

Technique: below the belly line (y=212) the four legs are cleanly separated
alpha runs. Each leg row is shifted horizontally by an amount that grows
from 0 at the belly to full stride at the paw, in 2px steps matching the
sprite's 2px dot grid. Four phases: diagonal extremes (0, 2) with passing
poses (1, 3) between them, where the forward-swinging pair lifts on an arc
(max 6px). No rotation/resampling, so outlines and dot texture are the
original pixels. Everything above y=212 (body, coat, scarf) moves as one
piece: 2px bob at passing plus a slight top shear (tilt, half-beat lag),
so clothing cannot float or tear. Far legs are drawn first, near legs on
top, preserving depth when a pair crosses.
"""
from PIL import Image, ImageDraw, ImageFont
import sys

CUT_Y = 212
STRIDE = 12      # paw horizontal travel from neutral, px (even = dot grid)
LIFT = 6         # passing paw lift max, px
# leg id -> (approx centre x for run assignment, paw bottom y)
LEGS = {
    'rear_near':  (30, 251),
    'rear_far':   (73, 243),
    'front_near': (144, 255),
    'front_far':  (192, 247),
}
DRAW_ORDER = ['rear_far', 'front_far', 'rear_near', 'front_near']
# 4 phases: swing = diagonal pair A (front_near+rear_far) position -1..1
# (pair B opposite), bob = body px, tilt = body-top shear px (half-beat lag),
# lift = pair swinging forward through passing ('A'|'B'|'')
PHASES = [
    {'swing': 1,  'bob': 0,  'tilt': -1, 'lift': ''},
    {'swing': 0,  'bob': -2, 'tilt': 1,  'lift': 'B'},
    {'swing': -1, 'bob': 0,  'tilt': 1,  'lift': ''},
    {'swing': 0,  'bob': -2, 'tilt': -1, 'lift': 'A'},
]


def leg_pair_a(leg):
    return leg in ('front_near', 'rear_far')


def leg_swing(ph, leg):
    return ph['swing'] if leg_pair_a(leg) else -ph['swing']


def leg_lift(ph, leg):
    return 1 if ph['lift'] and (ph['lift'] == 'A') == leg_pair_a(leg) else 0


def leg_runs(im):
    """rows y>=CUT_Y -> {leg: [(y, x0, x1), ...]} from alpha runs."""
    px = im.load()
    out = {k: [] for k in LEGS}
    for y in range(CUT_Y, im.height):
        runs, s = [], None
        for x in range(im.width):
            on = px[x, y][3] > 8
            if on and s is None:
                s = x
            if not on and s is not None:
                runs.append((s, x - 1)); s = None
        if s is not None:
            runs.append((s, im.width - 1))
        for x0, x1 in runs:
            if x1 - x0 < 3:
                continue
            cx = (x0 + x1) / 2
            leg = min(LEGS, key=lambda k: abs(LEGS[k][0] - cx))
            out[leg].append((y, x0, x1))
    return out


def make_frame(src, ph):
    bob = ph['bob']
    im = Image.new('RGBA', src.size, (0, 0, 0, 0))
    # body (incl. coat/scarf) as one piece: bob + top shear tilt
    for y in range(CUT_Y):
        shear = round(ph['tilt'] * max(0.0, 1 - y / CUT_Y))
        im.alpha_composite(src.crop((0, y, src.width, y + 1)), (shear, y + bob))
    runs = leg_runs(src)
    for leg in DRAW_ORDER:
        d = leg_swing(ph, leg)
        bottom = LEGS[leg][1]
        for (y, x0, x1) in runs[leg]:
            t = max(0.0, min(1.0, (y - CUT_Y) / max(1, bottom - CUT_Y)))
            dx = round(d * STRIDE * (t ** 1.15) / 2) * 2
            dy = -round(LIFT * (t ** 2) / 2) * 2 if leg_lift(ph, leg) else 0
            dy += bob if t < 0.5 else 0  # leg top follows body, paw stays planted
            strip = src.crop((x0, y, x1 + 1, y + 1))
            im.alpha_composite(strip, (x0 + dx, y + dy))
            if bob and 0.4 < t < 0.6:  # fill the 1-row stretch where bob tapers off
                im.alpha_composite(strip, (x0 + dx, y + dy + 1))
    return im


def main():
    naked_path, outfit_path, gif_path, sheet_path, font_path = sys.argv[1:6]
    sprites = []
    for path, label in [(naked_path, '보리 · 맨몸'), (outfit_path, '보리 · 비옷+목도리')]:
        src = Image.open(path).convert('RGBA')
        if src.height < 256:  # outfit art is 256x255; pad to common canvas
            padded = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
            padded.alpha_composite(src, (0, 256 - src.height))
            src = padded
        sprites.append((label, [make_frame(src, ph) for ph in PHASES]))

    W, H = 600, 344
    font = ImageFont.truetype(font_path, 22)
    gif_frames = []
    for fi in range(4):
        canvas = Image.new('RGB', (W, H), (251, 243, 223))
        d = ImageDraw.Draw(canvas)
        for pi, (label, frames) in enumerate(sprites):
            ox = pi * 300
            d.rounded_rectangle([ox + 10, 10, ox + 290, H - 10], radius=18,
                                fill=(255, 250, 240), outline=(217, 185, 140), width=2)
            tw = d.textlength(label, font=font)
            d.text((ox + (300 - tw) / 2, 20), label, font=font, fill=(107, 74, 47))
            # ground shadow
            d.ellipse([ox + 52, 300, ox + 252, 320], fill=(232, 214, 182))
            canvas.paste(frames[fi], (ox + 22, 52), frames[fi])
        gif_frames.append(canvas)

    pal = gif_frames[0].quantize(colors=256, method=Image.MEDIANCUT,
                                 dither=Image.Dither.NONE)
    q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in gif_frames]
    q[0].save(gif_path, save_all=True, append_images=q[1:],
              duration=130, loop=0, optimize=True)
    print('wrote', gif_path)

    # contact sheet: 4 phases in a 2x2 grid, checker-free cream bg
    sheet = Image.new('RGB', (1200, 688), (251, 243, 223))
    for i, fr in enumerate(gif_frames):
        sheet.paste(fr, ((i % 2) * 600, (i // 2) * 344))
    sheet.save(sheet_path)
    print('wrote', sheet_path)


if __name__ == '__main__':
    main()

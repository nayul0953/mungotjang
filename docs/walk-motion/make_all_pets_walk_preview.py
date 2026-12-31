from PIL import Image, ImageDraw, ImageFont
import sys

# pet: cut_y, stride, {leg:(centre_x, paw_bottom)}, front split x (merged front legs)
PETS = {
    'bori':   (212, 12, {'rear_near': (30, 251), 'rear_far': (73, 243),
                         'front_near': (144, 255), 'front_far': (192, 247)}, None),
    'kkami':  (140, 10, {'rear_near': (68, 187), 'rear_far': (105, 181),
                         'front_near': (175, 187), 'front_far': (193, 183)}, 184),
    'dubu':   (200, 12, {'rear_near': (28, 238), 'rear_far': (70, 230),
                         'front_near': (145, 240), 'front_far': (188, 230)}, None),
    'cheese': (144, 10, {'rear_near': (70, 195), 'rear_far': (112, 189),
                         'front_near': (178, 195), 'front_far': (198, 193)}, 188),
}
ORDER = ['rear_far', 'front_far', 'rear_near', 'front_near']
# 4 phases: swing = diagonal pair A (front_near+rear_far) position -1..1
# (pair B opposite), bob = body px, tilt = body-top shear px (half-beat lag),
# lift = pair swinging forward through passing ('A'|'B'|'')
PHASES = [
    {'swing': 1,  'bob': 0,  'tilt': -1, 'lift': ''},
    {'swing': 0,  'bob': -2, 'tilt': 1,  'lift': 'B'},
    {'swing': -1, 'bob': 0,  'tilt': 1,  'lift': ''},
    {'swing': 0,  'bob': -2, 'tilt': -1, 'lift': 'A'},
]
LIFT = 6


def leg_pair_a(leg):
    return leg in ('front_near', 'rear_far')


def leg_swing(ph, leg):
    return ph['swing'] if leg_pair_a(leg) else -ph['swing']


def leg_lift(ph, leg):
    return 1 if ph['lift'] and (ph['lift'] == 'A') == leg_pair_a(leg) else 0


def leg_runs(im, pet):
    cut, _, legs, split = PETS[pet]
    px = im.load(); out = {k: [] for k in legs}
    for y in range(cut, im.height):
        runs, s = [], None
        for x in range(im.width):
            on = px[x, y][3] > 8
            if on and s is None: s = x
            if not on and s is not None:
                runs.append((s, x - 1)); s = None
        if s is not None: runs.append((s, im.width - 1))
        segs = []
        for x0, x1 in runs:
            if split and x0 < split < x1 and x0 > 120:
                segs += [(x0, split - 1), (split, x1)]
            else:
                segs.append((x0, x1))
        for x0, x1 in segs:
            if x1 - x0 < 3: continue
            cx = (x0 + x1) / 2
            leg = min(legs, key=lambda k: abs(legs[k][0] - cx))
            out[leg].append((y, x0, x1))
    return out


def make_frame(src, pet, ph):
    cut, stride, legs, _ = PETS[pet]
    bob = ph['bob']
    im = Image.new('RGBA', src.size, (0, 0, 0, 0))
    # body (incl. coat/scarf) as one piece: bob + top shear tilt
    for y in range(cut):
        shear = round(ph['tilt'] * max(0.0, 1 - y / cut))
        im.alpha_composite(src.crop((0, y, src.width, y + 1)), (shear, y + bob))
    runs = leg_runs(src, pet)
    for leg in ORDER:
        d, bottom = leg_swing(ph, leg), legs[leg][1]
        for (y, x0, x1) in runs[leg]:
            t = max(0.0, min(1.0, (y - cut) / max(1, bottom - cut)))
            curve = 0.85 if pet in ('kkami', 'cheese') else 1.15
            dx = round(d * stride * (t ** curve) / 2) * 2
            dy = (-round(LIFT * (t ** 2) / 2) * 2 if leg_lift(ph, leg) else 0) + (bob if t < 0.5 else 0)
            strip = src.crop((x0, y, x1 + 1, y + 1))
            im.alpha_composite(strip, (x0 + dx, y + dy))
            if bob and 0.4 < t < 0.6:
                im.alpha_composite(strip, (x0 + dx, y + dy + 1))
    return im


def main():
    www, gif_path, sheet_path, font_path = sys.argv[1:5]
    names = {'bori': '보리', 'kkami': '까미', 'dubu': '두부', 'cheese': '치즈'}
    rows = []
    for kind, suffix in [('맨몸', None), ('비옷+목도리', 'wear-raincoat-scarf')]:
        row = []
        for pet in ['bori', 'kkami', 'dubu', 'cheese']:
            path = f'{www}/pet-{pet}.png' if suffix is None else f'{www}/{pet}-{suffix}.png'
            src = Image.open(path).convert('RGBA')
            frames = [make_frame(src, pet, ph) for ph in PHASES]
            row.append((f'{names[pet]} · {kind}', frames))
        rows.append(row)

    PW, PH = 220, 252
    W, H = PW * 4, PH * 2
    font = ImageFont.truetype(font_path, 20)
    gif_frames = []
    for fi in range(4):
        canvas = Image.new('RGB', (W, H), (251, 243, 223))
        d = ImageDraw.Draw(canvas)
        for ri, row in enumerate(rows):
            for pi, (label, frames) in enumerate(row):
                ox, oy = pi * PW, ri * PH
                d.rounded_rectangle([ox + 6, oy + 6, ox + PW - 6, oy + PH - 6],
                                    radius=16, fill=(255, 250, 240),
                                    outline=(217, 185, 140), width=2)
                tw = d.textlength(label, font=font)
                d.text((ox + (PW - tw) / 2, oy + 14), label, font=font, fill=(107, 74, 47))
                fr = frames[fi]
                dh = 186
                dw = round(fr.width * dh / fr.height)
                if dw > PW - 24:
                    dw = PW - 24; dh = round(fr.height * dw / fr.width)
                disp = fr.resize((dw, dh), Image.NEAREST)
                d.ellipse([ox + 34, oy + PH - 34, ox + PW - 34, oy + PH - 18],
                          fill=(232, 214, 182))
                canvas.paste(disp, (ox + (PW - dw) // 2, oy + PH - 28 - dh), disp)
        gif_frames.append(canvas)

    pal = gif_frames[0].quantize(colors=256, method=Image.MEDIANCUT, dither=Image.Dither.NONE)
    q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in gif_frames]
    q[0].save(gif_path, save_all=True, append_images=q[1:], duration=130, loop=0, optimize=True)
    sheet = Image.new('RGB', (W * 2, H * 2), (251, 243, 223))
    for i, fr in enumerate(gif_frames):
        sheet.paste(fr, ((i % 2) * W, (i // 2) * H))
    sheet.save(sheet_path)
    print('wrote', gif_path, sheet_path)


if __name__ == '__main__':
    main()

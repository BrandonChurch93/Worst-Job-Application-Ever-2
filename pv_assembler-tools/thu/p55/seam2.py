#!/usr/bin/env python3
# seam2.py P55.mp4 OUTDIR : ORDER 643 item 5 and ORDER 638's sheet, labels by ORDER 650 (plain words, no capitals, label 8 px clear, true rows named).
import sys, subprocess, glob, numpy as np
from PIL import Image, ImageDraw, ImageFont
P55, OUT = sys.argv[1:3]; P54 = '/dev/shm/thu4/thursday4-silent-words-crf28.mp4'; W, H = 960, 540; BH = 126; STEP = BH + 30
RUNS = [(1056, 2358), (2816, 3274), (3478, 3754), (3814, 3836), (6322, 7018), (12962, 13564), (13672, 13766)]
SESS = [(1056, 3178), (3180, 3958), (6322, 7012), (12962, 13766)]
AGAIN = [(1016, 4016), (6300, 7014), (12948, 13768)]   # played frames of the parts of the video made again (join.log, gatec.txt)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15); WH = (255, 255, 255); YE = (255, 220, 0)
def grab(v, frames):
    idx = sorted(set(x // 2 for x in frames)); sel = '+'.join(f'eq(n,{i})' for i in idx)
    r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', v, '-vf', f"select='{sel}'", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True); assert r.returncode == 0 and len(r.stdout) == len(idx) * W * H * 3
    a = np.frombuffer(r.stdout, np.uint8).reshape(len(idx), H, W, 3); return {2 * i: Image.fromarray(a[k]) for k, i in enumerate(idx)}
def lst(ps):
    d = {}
    for p in ps:
        for l in open(p):
            a = l.split()
            if len(a) == 2: d[int(a[0])] = a[1]
    return d
THU = lst(['/tmp/thu/pieces/0/sha256-0-3178.txt', '/tmp/thu/pieces/3180/sha256-3180-3978.txt', '/tmp/thu/pieces/6322/sha256-6322-7738.txt', '/tmp/thu/pieces/12962/sha256-12962-13922.txt'])
NEW = lst(['/dev/shm/p55/slice-1056/sha256-1056-3178.txt', '/tmp/thu/p55/pieces/3180/sha256-3180-3978.txt', '/tmp/thu/p55/pieces/6322/sha256-6322-7032.txt', '/tmp/thu/p55/pieces/12962/sha256-12962-13786.txt'])
LOW = {1056: 'rows 254 to 267', 6322: 'rows 228 to 251', 12962: 'rows 251 to 260', 13766: 'rows 229 to 280'}
def kind(x):
    if not any(a <= x <= b for a, b in SESS):
        return "Thursday's picture, not drawn again; this part of the video was made again" if any(a <= x <= b for a, b in AGAIN) else "Thursday's picture, untouched in the video"
    assert x in NEW
    if NEW[x] == THU[x]: return "drawn again, the drawn picture equals Thursday's to the bit"
    return "drawn again, differs from Thursday's" + (f' at {LOW[x]}, below this strip' if x in LOW else '')
def page(name, head, strips, tail=None):
    hh = 8 + 19 * len(head) + 4 + len(strips) * STEP + (22 + 94 + 8 if tail else 0)
    S = Image.new('RGB', (W + 16, hh), (24, 24, 24)); d = ImageDraw.Draw(S); y = 6
    for i, t in enumerate(head): ff = fb if i == 0 else f; assert ff.getlength(t) <= W, t; d.text((8, y), t, font=ff, fill=WH); y += 19
    y += 4
    for im, lab in strips:
        assert f.getlength(lab) <= W, lab; S.paste(im.crop((0, 0, W, BH)), (8, y)); d.text((8, y + BH + 2), lab, font=f, fill=YE); y += STEP
    if tail:
        d.text((8, y), tail[0], font=f, fill=WH); S.paste(tail[1], (8, y + 22)); S.paste(tail[2], (8 + 420, y + 22))
    o = f'{OUT}/{name}.png'; S.save(o); print(o, S.size, S.size[0] * S.size[1], 'OVER THE CAP' if S.size[0] * S.size[1] >= 1150000 else 'under 1.15 megapixels')
items = []
for k, (a, b) in enumerate(RUNS, 1):
    items.append((a - 2, f'frame {a-2}: the last before stretch {k} ({a} to {b}); {kind(a-2)}'))
    items.append((a, f'frame {a}: the first of stretch {k} ({a} to {b}); {kind(a)}'))
    items.append((b, f'frame {b}: the last of stretch {k} ({a} to {b}); {kind(b)}'))
    items.append((b + 2, f'frame {b+2}: the first after stretch {k} ({a} to {b}); {kind(b+2)}'))
items.append((3480, f'frame 3480: inside stretch 3 (3478 to 3754), the camera leaving the page; {kind(3480)}'))
items.append((3830, f'frame 3830: inside stretch 4 (3814 to 3836), the pinball table fills the picture; {kind(3830)}'))
G = [[2356, 2358, 2360], [13562, 13564, 13566], [13670, 13672, 13674]]
n55 = grab(P55, [x for x, _ in items] + [1500] + sum(G, [])); n54 = grab(P54, [1500] + sum(G, []))
PER = 6; pages = [items[i:i + PER] for i in range(0, len(items), PER)]; n = len(pages)
for p, pg in enumerate(pages, 1):
    head = [f'Seam sheet {p} of {n}, from the new joined video as it plays, with the narrator\'s words (draft, 960 by 540).',
            'Each strip: rows 0 to 125 of the frame at real size, whole width. The yellow line under a strip names it.',
            'The seven stretches: the frames where the step row or heading can be in view (list of the helper who made the change).']
    tail = None
    if p == n: tail = ("The step row at real size on frame 1500 (columns 503 to 907, rows 4 to 97). Left: Thursday's video. Right: the new video.", n54[1500].crop((503, 4, 908, 98)), n55[1500].crop((503, 4, 908, 98)))
    page(f'seam-sheet-{p}-of-{n}_new-video_ends-of-the-seven-stretches', head, [(n55[x], lab) for x, lab in pg], tail)
WHAT = ['the step row leaves at the top right; 2358 is the last drawn picture that differs, 2360 equals Thursday\'s to the bit.',
        'the row and heading leave at the top left; 13564 is the last drawn picture that differs, 13566 equals Thursday\'s to the bit.',
        'the row and heading come in at the top left; 13672 is the first drawn picture that differs, 13670 equals Thursday\'s to the bit.']
for p, (fr, what) in enumerate(zip(G, WHAT), 1):
    head = [f'Stretch end {p} of 3: frames {fr[0]}, {fr[1]}, {fr[2]}. Thursday\'s video above the new one (draft, 960 by 540).',
            'Each strip: rows 0 to 125 of the frame at real size, whole width. The yellow line under a strip names it.',
            'Here ' + what]
    strips = []
    for x in fr:
        strips.append((n54[x], f"frame {x}, Thursday's video"))
        strips.append((n55[x], f'frame {x}, the new video; {kind(x)}'))
    page(f'stretch-end-sheet-{p}-of-3_frames-{fr[0]}-{fr[1]}-{fr[2]}_thursday-above-new', head, strips)

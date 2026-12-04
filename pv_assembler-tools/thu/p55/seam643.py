#!/usr/bin/env python3
# seam643.py P55.mp4 OUTPREFIX : ORDER 643 item 5. From the JOINED video (coded, with the words): for both ends of each of wiring's seven runs,
# the top band (rows 0 to 125) at real size of the picture just outside and the first inside, played frame under each; plus 3480 and 3830; the step row at real size.
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
P55, PRE = sys.argv[1:3]; P54 = '/dev/shm/thu4/thursday4-silent-words-crf28.mp4'; W, H = 960, 540; BH = 126
RUNS = [(1056, 2358), (2816, 3274), (3478, 3754), (3814, 3836), (6322, 7018), (12962, 13564), (13672, 13766)]
SESS = [(1056, 3178), (3180, 3958), (6322, 7012), (12962, 13766)]
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15); WH = (255, 255, 255); YE = (255, 220, 0)
def grab(v, frames):
    idx = sorted(set(x // 2 for x in frames)); sel = '+'.join(f'eq(n,{i})' for i in idx)
    r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', v, '-vf', f"select='{sel}'", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True); assert r.returncode == 0 and len(r.stdout) == len(idx) * W * H * 3
    a = np.frombuffer(r.stdout, np.uint8).reshape(len(idx), H, W, 3); return {2 * i: Image.fromarray(a[k]) for k, i in enumerate(idx)}
import glob
def lst(ps):
    d = {}
    for p in ps:
        for l in open(p):
            a = l.split()
            if len(a) == 2: d[int(a[0])] = a[1]
    return d
THU = lst(['/tmp/thu/pieces/0/sha256-0-3178.txt', '/tmp/thu/pieces/3180/sha256-3180-3978.txt', '/tmp/thu/pieces/6322/sha256-6322-7738.txt', '/tmp/thu/pieces/12962/sha256-12962-13922.txt'])
NEW = lst(['/dev/shm/p55/slice-1056/sha256-1056-3178.txt', '/tmp/thu/p55/pieces/6322/sha256-6322-7032.txt', '/tmp/thu/p55/pieces/12962/sha256-12962-13786.txt'] + glob.glob('/tmp/thu/p55/pieces/3180/sha256-3180-3978.txt'))
LOW = {1056: 'rows 254 to 267', 6322: 'rows 228 to 251', 12962: 'rows 251 to 260', 13766: 'rows 229 to 280'}
def kind(x):
    if not any(a <= x <= b for a, b in SESS): return "Thursday's picture, kept"
    if x not in NEW: return 'drawn again (sha256 list not held)'
    k = "drawn again, differs from Thursday's" if NEW[x] != THU[x] else "drawn again, the file equals Thursday's to the bit"
    return k + (f' at {LOW[x]}, below this strip' if x in LOW else '')
items = []   # (played, label under it)
for k, (a, b) in enumerate(RUNS, 1):
    items.append((a - 2, f'played {a-2}: just OUTSIDE run {k} ({a} to {b}), before it; {kind(a-2)}'))
    items.append((a, f'played {a}: FIRST inside run {k} ({a} to {b}); {kind(a)}'))
    items.append((b, f'played {b}: LAST inside run {k} ({a} to {b}); {kind(b)}'))
    items.append((b + 2, f'played {b+2}: just OUTSIDE run {k} ({a} to {b}), after it; {kind(b+2)}'))
items.append((3480, f'played 3480: inside run 3 (3478 to 3754), the row in the frame over the table; {kind(3480)}'))
items.append((3830, f'played 3830: inside run 4 (3814 to 3836), the row at the top edge; {kind(3830)}'))
for _, lab in items: assert f.getlength(lab) <= W, lab
pics = grab(P55, [x for x, _ in items] + [1500]); t1500 = grab(P54, [1500])[1500]
PER = 6; pages = [items[i:i + PER] for i in range(0, len(items), PER)]; n = len(pages)
for p, page in enumerate(pages, 1):
    last = p == n; hh = 46 + len(page) * (BH + 22) + (22 + 94 + 6 if last else 0)
    S = Image.new('RGB', (W + 16, hh), (24, 24, 24)); d = ImageDraw.Draw(S)
    d.text((8, 4), f'SEAM SHEET {p} of {n}, from the JOINED video (Preview 55, as coded, with the words; draft 960 by 540).', font=fb, fill=WH)
    d.text((8, 23), 'Each strip: rows 0 to 125 of the frame at real size, the whole width. The played frame stands UNDER its strip.', font=fb, fill=WH)
    y = 46
    for x, lab in page:
        S.paste(pics[x].crop((0, 0, W, BH)), (8, y)); d.text((8, y + BH + 2), lab, font=f, fill=YE); y += BH + 22
    if last:
        d.text((8, y), "The step row at real size on played 1500 (x 503 to 907, y 4 to 97). Left: Preview 54 (Thursday's). Right: Preview 55.", font=f, fill=WH)
        S.paste(t1500.crop((503, 4, 908, 98)), (8, y + 22)); S.paste(pics[1500].crop((503, 4, 908, 98)), (8 + 420, y + 22))
    o = f'{PRE}-{p}of{n}.png'; S.save(o); print(o, S.size, S.size[0] * S.size[1], 'OVER THE CAP' if S.size[0] * S.size[1] >= 1150000 else 'under 1.15 MP')

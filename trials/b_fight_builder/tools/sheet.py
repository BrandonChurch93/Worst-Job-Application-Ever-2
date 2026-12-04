import json, sys, glob, os
from PIL import Image, ImageDraw, ImageFont
# usage: sheet.py OUT 'thirds own list' 'real own list' 'dirs comma' HEADERFILE [crop x0,y0,x1,y1 for real tiles]
out, thirds, reals, dirs, hf = sys.argv[1], eval(sys.argv[2]), eval(sys.argv[3]), sys.argv[4].split(','), sys.argv[5]
crop = tuple(int(v) for v in sys.argv[6].split(',')) if len(sys.argv) > 6 else None
m = {r[3]: r[0] for r in json.load(open(os.environ.get('MAP', '/tmp/fx/o674/map.json')))['rows']}
TAG = os.environ.get('TAG', 'a4eee659+6')
THU = 'thu' in os.environ.get('MAP', '')
COLSR = int(os.environ.get('COLSR', '0'))
def path(own):
    p = m[float(own)]
    for d in dirs:
        f = os.path.join(d, 'o674-f%06d.png' % p)
        if os.path.exists(f): return f, p
    raise SystemExit('missing own %d tree %d' % (own, p))
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
FB = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
head = [l.rstrip('\n') for l in open(hf)]
assert all(len(l) <= 131 for l in head), [len(l) for l in head]
TW, TH, LB, G, COLS = 320, 180, 15, 4, 4
W = COLS * TW + (COLS + 1) * G
if not thirds: W = (COLSR or len(reals)) * ((crop[2] - crop[0] if crop else 960) + G) + G
hh = 8 + 15 * len(head) + 6
rows = (len(thirds) + COLS - 1) // COLS
rh = 0
if reals:
    rw = (crop[2] - crop[0]) if crop else 960; rhh = (crop[3] - crop[1]) if crop else 540
    per = max(1, W // (rw + G)); rrows = (len(reals) + per - 1) // per; rh = rrows * (rhh + LB + G)
H = hh + rows * (TH + LB + G) + rh + G
im = Image.new('RGB', (W, H), (247, 246, 242)); d = ImageDraw.Draw(im)
for i, l in enumerate(head): d.text((G + 2, 6 + 15 * i), l, font=(FB(11) if i == 0 else F(11)), fill=(20, 20, 20))
def lab(x, y, w, own, p, big=False):
    d.text((x + 2, y + 1), 'played %d = own %d' % (p, own) if THU else 'own %d = played %d' % (own, own - 391), font=FB(10), fill=(20, 20, 20))
    d.text((x + 172, y + 1), ('real size, x %d-%d y %d-%d; ' % (crop[0], crop[2], crop[1], crop[3]) if (big and crop) else 'real size; ' if big else '') + (TAG if THU else TAG + ' f%d' % p), font=F(10), fill=(70, 70, 70))
for i, own in enumerate(thirds):
    f, p = path(own); t = Image.open(f).convert('RGB'); assert t.size == (960, 540), t.size
    x = G + (i % COLS) * (TW + G); y = hh + (i // COLS) * (TH + LB + G)
    im.paste(t.resize((TW, TH), Image.LANCZOS), (x, y)); lab(x, y + TH, TW, own, p)
y0 = hh + rows * (TH + LB + G)
for i, own in enumerate(reals):
    f, p = path(own); t = Image.open(f).convert('RGB')
    if crop: t = t.crop(crop)
    x = G + (i % per) * (rw + G); y = y0 + (i // per) * (rhh + LB + G)
    im.paste(t, (x, y)); lab(x, y + rhh, rw, own, p, True)
mp = W * H / 1e6
assert W <= 1500 and mp <= 1.15, (W, H, mp)
im.save(out, optimize=True); print(out, W, H, '%.3f MP' % mp)

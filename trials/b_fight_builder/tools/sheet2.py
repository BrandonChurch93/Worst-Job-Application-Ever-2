import json, sys, os
from PIL import Image, ImageDraw, ImageFont
# usage: sheet2.py OUT SPEC.json ; SPEC = {"dir":..., "tag":..., "head":file, "rows":[[[own, crop|null, "third"|"real"], ...], ...]}
out, spec = sys.argv[1], json.load(open(sys.argv[2]))
m = {int(r[3]): r[0] for r in json.load(open('/tmp/fx/o674/map-thu.json'))['rows']}
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
FB = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
head = [l.rstrip('\n') for l in open(spec['head'])]
assert all(len(l) <= 131 for l in head), [len(l) for l in head]
G, LB = 4, 15
tiles = []
for row in spec['rows']:
    rr = []
    for own, crop, kind in row:
        p = m[own]; f = os.path.join(spec['dir'], 'o674-f%06d.png' % p)
        t = Image.open(f).convert('RGB'); assert t.size == (960, 540), t.size
        if crop: t = t.crop(tuple(crop))
        if kind == 'third': t = t.resize((t.size[0] // 3, t.size[1] // 3), Image.LANCZOS)
        rr.append((t, own, p, crop, kind))
    tiles.append(rr)
W = max(sum(t[0].size[0] + G for t in rr) + G for rr in tiles)
hh = 8 + 15 * len(head) + 6
H = hh + sum(max(t[0].size[1] for t in rr) + LB + G for rr in tiles) + G
im = Image.new('RGB', (W, H), (247, 246, 242)); d = ImageDraw.Draw(im)
for i, l in enumerate(head): d.text((G + 2, 6 + 15 * i), l, font=(FB(11) if i == 0 else F(11)), fill=(20, 20, 20))
y = hh
for rr in tiles:
    x = G; th = max(t[0].size[1] for t in rr)
    for t, own, p, crop, kind in rr:
        im.paste(t, (x, y))
        a = 'played %d = own %d' % (p, own)
        d.text((x + 2, y + t.size[1] + 1), a, font=FB(10), fill=(20, 20, 20))
        b = (('real size; ' if spec.get('shortreal') else 'real size, x %d-%d y %d-%d; ' % (crop[0], crop[2], crop[1], crop[3]) if crop else 'real size; ') if kind == 'real' else '') + spec['tag']
        fs = 10
        while fs > 8 and 8 + d.textlength(a, font=FB(10)) + d.textlength(b, font=F(fs)) > t.size[0]: fs -= 1
        assert 8 + d.textlength(a, font=FB(10)) + d.textlength(b, font=F(fs)) <= t.size[0], (own, 'label too wide')
        d.text((x + 8 + d.textlength(a, font=FB(10)), y + t.size[1] + 1), b, font=F(fs), fill=(70, 70, 70))
        x += t.size[0] + G
    y += th + LB + G
mp = W * H / 1e6
assert W <= 1500 and mp <= 1.15, (W, H, mp)
im.save(out, optimize=True); print(out, W, H, '%.3f MP' % mp)

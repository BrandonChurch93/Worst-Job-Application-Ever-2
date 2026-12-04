# Line sketch of the figure from sk.ts: elevation seen from the south (page x across, height up). My own check, not a film picture.
import json, sys, math
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 8
D = json.load(open(src)); rows = [r for r in D['rows'] if not r.get('none')]
hits = {c['frame']: c for c in D['contacts']}
W, H, half, top = 230, 210, 190, 300   # cell px; window: +-half page px about him, 0..top px up
s = W / (2 * half)
n = len(rows); R = math.ceil(n / cols)
im = Image.new('RGB', (cols * W, R * H), 'white'); d = ImageDraw.Draw(im)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
except Exception: font = ImageFont.load_default()
ARM, LEG = 43 * 1.5, 40 * 1.5
def ik(a, b, L, way):
    dx, dz = b[0] - a[0], b[1] - a[1]; dist = math.hypot(dx, dz)
    if dist >= L or dist < 1e-6: return None
    h = math.sqrt((L / 2) ** 2 - (dist / 2) ** 2); mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    nx, nz = -dz / dist, dx / dist
    if nx * way[0] + nz * way[1] < 0: nx, nz = -nx, -nz
    return (mx + nx * h, mz + nz * h)
for i, r in enumerate(rows):
    ox, oy = (i % cols) * W, (i // cols) * H
    cx = r['x']
    X = lambda x: ox + W / 2 + (x - cx) * s
    Z = lambda z: oy + H - 22 - z * s
    d.rectangle([ox, oy, ox + W - 1, oy + H - 1], outline='#bbb')
    d.line([ox, Z(0), ox + W, Z(0)], fill='#888')
    # the boss as a box: hull, helm, legs to the feet; planned place
    b = r['boss']; bx = b['x']; west = cx < bx; sg = -1 if west else 1
    if abs(bx - cx) < half + 300:
        d.rectangle([X(bx - 113), Z(121), X(bx + 113), Z(91)], outline='#c33')
        d.rectangle(sorted([X(bx + sg * 84), X(bx + sg * 154)]) [0:1] + [Z(237)] + sorted([X(bx + sg * 84), X(bx + sg * 154)])[1:2] + [Z(121)], outline='#c33')
        d.line([X(bx + sg * 113), Z(158), X(bx + sg * 274), Z(158)], fill='#c33')
        for e in (-1, 1):
            d.line([X(bx + e * 100), Z(100), X(bx + e * 230), Z(163), X(bx + e * 255), Z(0)], fill='#e99')
    if r['ground'] > 0: d.line([X(cx - 40), Z(r['ground']), X(cx + 40), Z(r['ground'])], fill='#36c')
    P = lambda v: (X(v[0]), Z(v[1]))
    d.polygon([P(v) for v in r['outline']], fill='#ddd', outline='black')
    for k in (0, 1):
        col = '#06a' if k == 0 else '#a40'
        a, h = r['sh'][k], r['hands'][k]
        e = ik(a, h, ARM, (0, -1))
        d.line([P(a)] + ([P(e)] if e else []) + [P(h)], fill=col, width=2)
        rr = 6 if r['grip'][k] > 0.5 else 4
        d.ellipse([X(h[0]) - rr, Z(h[1]) - rr, X(h[0]) + rr, Z(h[1]) + rr], fill=col if r['grip'][k] > 0.5 else 'white', outline=col)
        a, h = r['hp'][k], r['feet'][k]
        e = ik(a, (h[0], h[1] + 10), LEG, (r['knees'][k], 0.2))
        d.line([P(a)] + ([P(e)] if e else []) + [P((h[0], h[1] + 10))], fill=col, width=2)
        d.rectangle([X(h[0]) - 8, Z(h[1] + 10), X(h[0]) + 8, Z(h[1])], fill=col)
    c = hits.get(r['f'])
    if c: d.line([X(c['x']) - 5, Z(c['z']), X(c['x']) + 5, Z(c['z'])], fill='#0a0', width=3); d.line([X(c['x']), Z(c['z']) + 5, X(c['x']), Z(c['z']) - 5], fill='#0a0', width=3)
    d.text((ox + 3, oy + 2), f"f{r['f']}  {r.get('cue') or ''} {r.get('shot') or ''}", fill='black', font=font)
    d.text((ox + 3, oy + H - 14), f"feet ({r['x']:.0f},{r['y']:.0f})" + (' HIT' if c else ''), fill='#555', font=font)
im.save(out); print(out, im.size)

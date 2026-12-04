import json, sys
from PIL import Image, ImageDraw
d = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/balls.json'))
tier = int(sys.argv[2]) if len(sys.argv) > 2 else 2
out = sys.argv[3] if len(sys.argv) > 3 else '/tmp/plot.png'
split = float(sys.argv[4]) if len(sys.argv) > 4 else 2.0
Y0 = 15.25 + 11.25 * tier
S = 40
t0 = d['steps'][0]['t']; t1 = d['steps'][-1]['t']
n = max(1, int((t1 - t0) / split + 0.999))
W = int(14.5 * S); H = int(12 * S)
im = Image.new('RGB', (W * n, H + 20), (20, 20, 24))
dr = ImageDraw.Draw(im)
cols = [(255, 255, 255), (255, 150, 60), (90, 200, 255), (150, 255, 120), (255, 110, 200), (255, 230, 80)]
def P(k, x, y): return (k * W + (x - 10 + 7.25) * S, (y - Y0 + 0.3) * S + 20)
for k in range(n):
    dr.rectangle([P(k, 3.25, Y0 + 0.3), P(k, 16.75, Y0 + 11.25)], outline=(90, 90, 100))
    for (x, y, w, h) in [(3.25, Y0 + 2.3, 2.5, 1.5), (14.25, Y0 + 2.3, 2.5, 1.5), (3.25, Y0 + 3.8, 1, 1.1)] if tier == 2 else [(3.25, 28.75, 2.6, 1.85), (14.3, 28.75, 2.45, 1.35), (15.2, 30.1, 1.55, 1.45)]:
        dr.rectangle([P(k, x, y), P(k, x + w, y + h)], outline=(120, 120, 60))
    for sx in (-1, 1):
        dr.polygon([P(k, 10 + sx * 3.95, Y0 + 5.55), P(k, 10 + sx * 3.95, Y0 + 7.05), P(k, 10 + sx * 2.65, Y0 + 7.45)], outline=(120, 60, 120))
        dr.line([P(k, 10 + sx * 3.47, Y0 + 8.95), P(k, 10 + sx * 0.75, Y0 + 10.22)], fill=(60, 160, 160), width=3)
        dr.line([P(k, 10 + sx * 5.35, Y0 + 6.3), P(k, 10 + sx * 5.35, Y0 + 8.05), P(k, 10 + sx * 3.55, Y0 + 8.5), P(k, 10 + sx * 3.55, Y0 + 9.45), P(k, 10 + sx * 1.2, Y0 + 10.8)], fill=(90, 90, 100))
    if tier == 1:
        for (x, y) in [(-1.1, 3.2), (1.1, 3.2), (0, 5.1)]:
            c = P(k, 10 + x, Y0 + y); dr.ellipse([c[0] - 0.75 * S, c[1] - 0.75 * S, c[0] + 0.75 * S, c[1] + 0.75 * S], outline=(160, 90, 60))
    dr.text((k * W + 6, 2), f"{t0 + k * split:.2f} to {min(t1, t0 + (k + 1) * split):.2f} s  frames {4758 + int(60 * (t0 + k * split))} to {4758 + int(60 * min(t1, t0 + (k + 1) * split))}", fill=(230, 230, 230))
prev = {}
for s in d['steps']:
    k = min(n - 1, int((s['t'] - t0) / split))
    for i, b in enumerate(s['b']):
        if b is None or b[3] != tier or b[2] not in ('plane', 'tow'):
            prev.pop(i, None); continue
        p = P(k, b[0], b[1])
        if i in prev and prev[i][0] == k: dr.line([prev[i][1], p], fill=cols[i % 6], width=2 if i == 0 else 1)
        prev[i] = (k, p)
for h in d['hits']:
    k = min(n - 1, int((h['t'] - t0) / split))
    p = P(k, h['x'], h['y'])
    if Y0 <= h['y'] < Y0 + 11.25:
        dr.ellipse([p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5], outline=cols[h['ball'] % 6], width=2)
        dr.text((p[0] + 6, p[1] - 6), h['id'].split('.', 1)[1][:10], fill=(180, 180, 180))
if im.width > 1500:
    r = 1500 / im.width; im = im.resize((1500, int(im.height * r)), Image.LANCZOS)
im.save(out); print(im.size)

#!/usr/bin/env python3
"""A blocking diagram of sequence 3 of the pinball scene, seen from straight above: NOT the film's picture. It draws what the five layer files of the
sequence call on each frame, from the JSON that dump.test.ts writes. Usage: blocking.py CALLS.json OUTDIR [step]"""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
step = int(sys.argv[3]) if len(sys.argv) > 3 else 6
d = json.load(open(src))
os.makedirs(out, exist_ok=True)
S = d['street']; TOP = S['top']; K = 540 / S['height']; U0 = 3.0
W, H = 960, 540
def font(px):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, px)
    return ImageFont.load_default()
F, FS, FB = font(13), font(11), font(17)
X = lambda u: (u - U0) * K
Y = lambda y: (y - TOP) * K
ev = d['events']; order = sorted(ev.items(), key=lambda kv: kv[1]['n'])
SHOTS = [('3.1', ev['cutIn']['n']), ('3.2', ev['cut2']['n']), ('3.3', ev['cut3']['n'])]
path = [(f['n'], f['ball']) for f in d['frames']]
def mixc(a, b, k): return tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))
def flipper(dr, f, deg, col, ring, wake):
    side = -1 if f['side'] == 'right' else 1; a = math.radians(deg); L = S['flip']['length']
    px, py = f['pivot']; tx, ty = px + side * math.cos(a) * L, py + math.sin(a) * L
    if ring > 0:
        dr.line([X(px), Y(py), X(tx), Y(ty)], fill=mixc((40, 44, 60), (255, 122, 26), ring), width=int(K * 0.8) + 10)
        dr.line([X(px), Y(py), X(tx), Y(ty)], fill=(20, 26, 44), width=int(K * 0.8) + 4)
    dr.line([X(px), Y(py), X(tx), Y(ty)], fill=mixc(col, (255, 236, 190), wake), width=int(K * 0.8))
    dr.ellipse([X(px) - 6, Y(py) - 6, X(px) + 6, Y(py) + 6], fill=(60, 60, 60))
for f in d['frames']:
    n = f['n']
    if n < d['first'] or (n - d['first']) % step: continue
    m, fx, b, act = f['machine'], f['fx'], f['ball'], f['act']
    slow = 1 - f['rate']
    im = Image.new('RGB', (W, H), mixc((20, 26, 44), (12, 14, 30), slow)); dr = ImageDraw.Draw(im, 'RGBA')
    # the board's things
    for mo in S['models']:
        x, y, w, h = mo['box']; col = (70, 76, 96); dx = 0
        if 'firehouse' in mo['id']: col = mixc((120, 34, 30), (255, 60, 40), m['firehouse']['flash'])
        if 'bank' in mo['id']: col = (170, 150, 110); dx = m['loans'] * 0.12
        if 'garage' in mo['id']: dr.ellipse([X(x), Y(y), X(x + w), Y(y + h)], outline=(120, 130, 150), width=2); continue
        dr.rectangle([X(x + dx), Y(y), X(x + w + dx), Y(y + h)], fill=col)
        label = {'street.firehouse': "You're Fired", 'street.bank': 'Student\nLoans'}.get(mo['id'])
        if label: dr.text((X(x) + 3, Y(y) + 3), label, font=FS, fill=(255, 255, 255))
    # the firehouse door (its mouth at the foot of the house)
    dr.line([X(4.4), Y(TOP + 3.8), X(5.7), Y(TOP + 3.8)], fill=mixc((30, 30, 30), (255, 220, 200), m['firehouse']['door']), width=2 + int(4 * m['firehouse']['door']))
    if fx['steam']['level'] > 0:
        for i in range(14):
            a = i * 2.4; r = 0.3 + 1.2 * fx['steam']['level'] * ((i * 37) % 10) / 10
            cx, cy = 4.5 + math.cos(a) * r * 1.2, TOP + 2.6 + math.sin(a) * r * 0.6
            dr.ellipse([X(cx) - 9, Y(cy) - 9, X(cx) + 9, Y(cy) + 9], fill=(220, 220, 230, int(70 * fx['steam']['level'])))
    for s in S['slings']:
        hot = m['slingHazard'] if s['id'] == 'street.sling.left' else 0
        dr.polygon([(X(s['a'][0]), Y(s['a'][1])), (X(s['b'][0]), Y(s['b'][1])), (X(s['c'][0]), Y(s['c'][1]))], fill=mixc((150, 120, 20), (255, 240, 120), hot), outline=(20, 20, 20))
    for pts in S['rails']:
        dr.line([(X(p[0]), Y(p[1])) for p in pts], fill=(150, 160, 180), width=3)
    # the drain: the plate and the chase lamps running inward
    dr.rectangle([X(8.9), Y(TOP + 10.85), X(11.1), Y(TOP + 11.2)], fill=mixc((40, 40, 46), (255, 210, 120), m['plate']))
    dr.text((X(8.95), Y(TOP + 10.87)), 'Unemployment Office', font=font(9), fill=(20, 20, 20))
    for side in (-1, 1):
        for i in range(5):
            lit = m['drainChase']['on'] and int(m['drainChase']['lamps']) % 5 == i
            cx, cy = 10 + side * (3.0 - i * 0.5), TOP + 9.9 + i * 0.16
            dr.ellipse([X(cx) - 4, Y(cy) - 4, X(cx) + 4, Y(cy) + 4], fill=(255, 230, 150) if lit else (70, 70, 80))
    for fl in S['flippers']:
        mine = fl['id'] == m['flipper']['id']
        flipper(dr, fl, m['flipper']['degrees'] if mine else 25, (230, 130, 30), fx['ring']['level'] if mine else 0, m['flipper']['wake'] if mine else 0)
    # the scorch trail and the ball
    if fx['scorch']['on']:
        pts = [(X(q['x']), Y(q['y'])) for (k, q) in path if fx['scorch']['from'] <= k <= n and q['st'] != 'air']
        if len(pts) > 1: dr.line(pts, fill=(10, 8, 8), width=7)
        pts = [(X(q['x']), Y(q['y'])) for (k, q) in path if fx['scorch']['from'] <= k <= n]
        if len(pts) > 1: dr.line(pts, fill=(200, 80, 20, 110), width=2)
    bx, by, r = X(b['x']), Y(b['y']), 0.5 * K
    if act['act'] != 'unseen':
        if fx['fire']['on']:
            lx, ly = fx['fire']['lean']; long = 0.7 + min(1.6, fx['fire']['speed'] / 14)
            for i in range(6, 0, -1):
                k = i / 6; cx, cy = bx + lx * K * long * k, by + ly * K * long * k; rr = r * (1.25 - 0.6 * k)
                dr.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(255, int(210 - 150 * k), 30, 150))
        dr.ellipse([bx - r, by - r, bx + r, by + r], fill=(200, 220, 240, 120), outline=(240, 250, 255), width=2)
        if act['act'] == 'flat': ang = math.atan2(b['y'] - act['from'][1], b['x'] - act['from'][0]) + math.pi
        elif act['act'] == 'tumble': ang = act['turns'] * 2 * math.pi * 3.5
        elif act['act'] == 'pointClick': ang = math.atan2(act['to']['y'] - b['y'], act['to']['x'] - b['x']) if act['phase'] in ('hold', 'dip') else act['k'] * 2.0 + (0 if act['phase'] == 'plant' else 1.0)
        else: ang = act['heading']
        dip = 5 if (act['act'] == 'pointClick' and act['phase'] == 'dip' and act['k'] < 0.5) else 0
        tip = (bx + math.cos(ang) * (r * 0.8 + dip), by + math.sin(ang) * (r * 0.8 + dip))
        l = (bx + math.cos(ang + 2.5) * r * 0.6, by + math.sin(ang + 2.5) * r * 0.6); rt = (bx + math.cos(ang - 2.5) * r * 0.6, by + math.sin(ang - 2.5) * r * 0.6)
        dr.polygon([tip, l, rt], fill=(255, 255, 255), outline=(0, 0, 0))
    if fx['clickRing']['on']:
        cx, cy = X(fx['clickRing']['from'][0]), Y(fx['clickRing']['from'][1]); rr = 8 + fx['clickRing']['k'] * 330
        dr.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=(255, 245, 220, int(255 * (1 - fx['clickRing']['k']))), width=4)
    if fx['shake'] > 0: dr.rectangle([0, 0, 671, H - 1], outline=(255, 60, 40), width=int(2 + 6 * fx['shake']))
    # the panel
    dr.rectangle([672, 0, W, H], fill=(8, 8, 12))
    shot = [s for s, k in SHOTS if n >= k][-1]
    dr.text((684, 8), f'n {n}   shot {shot}', font=FB, fill=(255, 255, 255))
    dr.text((684, 32), 'BLOCKING, from above. Stand-in take:', font=FS, fill=(255, 190, 90)); dr.text((684, 46), 'straight lines, target frames. Not the picture.', font=FS, fill=(255, 190, 90))
    y = 70
    for k, e in order:
        age = n - e['n']; col = (255, 255, 255) if 0 <= age < 6 else (150, 200, 150) if age >= 0 else (110, 110, 120)
        dr.text((684, y), f"{e['n']:>5}  {e['name']}", font=F, fill=col); y += 16
    y += 6
    a = act['act'] + (' / ' + act['phase'] if act['act'] == 'pointClick' else '')
    rows = [('he', a), ('film rate', f"{f['rate']:.2f}"), ('ball', f"{b['st']}, {b['speed']:.0f} balls a second"), ('fire', b['fire']),
            ('door', f"{m['firehouse']['door']:.1f}  flash {m['firehouse']['flash']:.1f}"), ('steam', f"{fx['steam']['level']:.2f}"),
            ('flipper', f"{m['flipper']['degrees']:.1f} deg  wake {m['flipper']['wake']:.2f}"), ('ring', f"{fx['ring']['level']:.2f}"),
            ('chase', 'on' if m['drainChase']['on'] else 'off'), ('lens shake', f"{fx['shake']:.2f}")]
    for k, v in rows:
        dr.text((684, y), k, font=F, fill=(140, 150, 170)); dr.text((770, y), v, font=F, fill=(255, 255, 255)); y += 16
    y += 6
    for c in d['cues']:
        if 0 <= n - c['frame'] < 12: dr.text((684, y), 'heard: ' + c['name'], font=F, fill=(120, 200, 255)); y += 15
    if slow > 0: dr.text((12, 512), f"THE FILM SLOWS: rate {f['rate']:.2f}", font=FB, fill=(160, 200, 255))
    im.save(os.path.join(out, f's03-n{n:04d}.png'))
print('drew', len(os.listdir(out)), 'pictures')

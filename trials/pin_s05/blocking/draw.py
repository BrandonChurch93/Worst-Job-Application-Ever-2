# The blocking diagram of sequence 5: one picture for every sixth frame from what the layers give on the stand-in take.
# A working drawing for the director's critics. It is NOT a frame of the film and nothing of the film reads it.
import json, sys, os, math
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
step = int(sys.argv[3]) if len(sys.argv) > 3 else 6
d = json.load(open(src)); L = d['layout']; ev = d['events']
os.makedirs(out, exist_ok=True)
W, H = 960, 540
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
TY = L['TIER_Y']; TH = L['TH']
y0, y1 = TY[0] - 1, L['OUTLET']['y'] + 3
S = (H - 40) / (y1 - y0)          # plan: pixels a ball
PX = 20
def plan(x, y): return (PX + x * S, 30 + (y - y0) * S)
# side view: down the page runs left to right, height up
SX, SW, SY = 300, 640, 250
def side(y, z): return (SX + (y1 - y) / (y1 - y0) * SW * -1 + SW, SY - z * 9)
shots = [('5.1', 'border.4to5', 'cut.5.2'), ('5.2', 'cut.5.2', 'cut.5.3'), ('5.3', 'cut.5.3', 'cut.5.4'), ('5.4', 'cut.5.4', 'window.first'), ('5.5', 'window.first', 'cut.5.6'), ('5.6 tube', 'cut.5.6', 'cut.5.6page'), ('5.6 today', 'cut.5.6page', 'scene.end')]
names = ['corporate', 'office', 'street']
trail = [(f['n'], f['ball']) for f in d['frames']]
for f in d['frames']:
    n = f['n']
    if (n - d['frames'][0]['n']) % step: continue
    im = Image.new('RGB', (W, H), (16, 18, 24)); g = ImageDraw.Draw(im)
    m = f['machine']; b = f['ball']
    # plan: the three boards, lit or dark
    for k in range(3):
        lit = m['lamps'][names[k]]; burst = m['burst'][names[k]]
        if m['strobe']: lit = 1; burst = 0.6
        c = int(40 + 90 * lit + 100 * burst)
        a = plan(3.25, TY[k]); bb = plan(16.75, TY[k] + TH)
        g.rectangle([a, bb], fill=(c // 3, c // 2, c) if not m['windows'] else (c, c * 3 // 4, c // 4), outline=(90, 90, 100))
        g.text((a[0] + 3, a[1] + 2), names[k], font=small, fill=(200, 200, 210))
    for mo in L['models']:
        x, y, w, h = mo['box']
        col = (120, 120, 130)
        if mo['id'] == 'corporate.hq': col = (255, 200, 60) if m['windows'] > 0 else (150, 130, 60)
        g.rectangle([plan(x, y), plan(x + w, y + h)], outline=col)
    for fl in L['flats']:
        if 'carpet' in fl['id']:
            x, y, w, h = fl['box']; g.rectangle([plan(x, y), plan(x + w, y + h)], fill=(150, 30, 30))
    g.line([plan(p[0], p[1]) for p in L['highway']], fill=(255, 255, 255) if any(c['name'] == 'wire-white' for c in f['fx']) else (110, 110, 120), width=2)
    g.line([plan(p[0], p[1]) for p in L['spiral']], fill=(110, 110, 120), width=1)
    o = L['OUTLET']; c = plan(o['x'], o['y']); r = o['ring'] / 2 * S
    g.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], outline=(200, 200, 200))
    dl = m['doorLamp']; c = plan(10, TY[0] + 4.6)
    g.ellipse([c[0] - 4, c[1] - 4, c[0] + 4, c[1] + 4], fill=(255, int(60 + 150 * dl['gold']), 40))
    # the ball's way so far, and the ball
    past = [plan(q['x'], q['y']) for (k, q) in trail if k <= n]
    if len(past) > 1: g.line(past, fill=(255, 140, 30), width=2)
    c = plan(b['x'], b['y'])
    fire = any(cc['name'] == 'comet' for cc in f['fx'])
    g.ellipse([c[0] - 5, c[1] - 5, c[0] + 5, c[1] + 5], fill=(255, 255, 255) if f['hero']['seen'] else (255, 210, 90), outline=(255, 120, 20) if fire else (160, 160, 160), width=2)
    # side view: floors, HQ, the way, the ball
    g.text((SX, 262 - 150), 'from the side: the page to the left is the top of the table; height times 9', font=small, fill=(150, 150, 160))
    for k in range(3):
        g.line([side(TY[k], L['floors'][k]), side(TY[k] + TH, L['floors'][k])], fill=(120, 120, 140), width=2)
    hq = [mo for mo in L['models'] if mo['id'] == 'corporate.hq'][0]
    x, y, w, h = hq['box']
    g.rectangle([side(y, L['floors'][0] + hq['h']), side(y + h, L['floors'][0])], outline=(255, 200, 60) if m['windows'] > 0 else (150, 130, 60))
    if m['windows'] > 0:
        top = L['floors'][0] + hq['h'] * m['windows']
        g.rectangle([side(y, top), side(y + h, L['floors'][0])], fill=(255, 200, 60))
    past = [side(q['y'], q['z']) for (k, q) in trail if k <= n]
    if len(past) > 1: g.line(past, fill=(255, 140, 30), width=2)
    c = side(b['y'], b['z']); g.ellipse([c[0] - 5, c[1] - 5, c[0] + 5, c[1] + 5], fill=(255, 255, 255), outline=(255, 120, 20) if fire else (160, 160, 160), width=2)
    # words
    shot = [s for s in shots if ev[s[1]] <= n < ev[s[2]]][0][0]
    g.text((300, 8), f'BLOCKING DIAGRAM, pin_s05, stand-in take. Not a frame of the film.', font=big, fill=(255, 220, 120))
    g.text((300, 32), f'n {n}   S {n / 60:.2f}   shot {shot}   carried by: {b["st"]}   speed {b["speed"] / 3.6:.1f} of 10 (stand-in)', font=font, fill=(230, 230, 235))
    now = [k for k, v in ev.items() if v <= n < v + step]
    g.text((300, 52), 'EVENT ON THIS PICTURE: ' + (', '.join(now) if now else 'none'), font=font, fill=(120, 255, 160) if now else (120, 120, 130))
    h = f['hero']
    lines = [
        'HE: ' + ('today\'s own frames' if h['today'] else ('not drawn, a glow' if not h['seen'] else ('tip held on HQ\'s doors, share %.2f' % h['want'] if h['want'] > 0 else 'point first (act 6)'))),
        'TABLE: lamps street %d office %d corporate %d | door lamp %s | lip %s | wire end %.2f' % (m['lamps']['street'], m['lamps']['office'], m['lamps']['corporate'], 'gold' if dl['gold'] >= 1 else 'red', 'broken' if m['coilLip']['broken'] else 'whole', m['wireEnd']),
        '       revolving door %s | HQ doors open %.2f | windows %.2f | strobe %d | reels %.2f' % ('torn off' if m['revolving']['torn'] else 'on its post', m['hqDoors']['open'], m['windows'], m['strobe'], m['reels']),
        'EFFECTS: ' + ', '.join('%s %.1f' % (c['name'], c['level']) for c in f['fx']),
        'HEARD: ' + ', '.join(c['sound'] for c in d['cues'] if c['from'] <= n <= max(c['to'], c['from'] + step - 1)),
    ]
    for i, t in enumerate(lines): g.text((300, 330 + i * 20, ), t, font=small, fill=(210, 210, 220))
    # the span's clock with the events
    a, z = d['frames'][0]['n'], ev['scene.end']
    X = lambda k: 300 + (k - a) / (z - a) * 640
    g.line([(300, 470), (940, 470)], fill=(120, 120, 130))
    for i, (k, v) in enumerate(sorted(ev.items(), key=lambda kv: kv[1])):
        if v < a: continue
        g.line([(X(v), 464), (X(v), 476)], fill=(200, 200, 210) if not k.startswith('cut') else (255, 90, 90))
    g.polygon([(X(n), 462), (X(n) - 5, 452), (X(n) + 5, 452)], fill=(255, 220, 120))
    g.text((300, 482), 'the span, border to end; red marks are cuts; a mark each for the take\'s named events', font=small, fill=(150, 150, 160))
    im.save(os.path.join(out, 'b%06d.png' % n))
print('done')

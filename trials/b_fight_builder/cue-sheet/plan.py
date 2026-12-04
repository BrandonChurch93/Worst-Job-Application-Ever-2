#!/usr/bin/env python3
"""The fight seen from straight above, as a plan. A blocking aid: marks for the boss and the arrow, NOT film pictures.
  python3 plan.py sheet OUT.png
  python3 plan.py video OUT.mp4 [--fps 60] [--contact PREFIX]
The video is silent: it starts on the first bar of the placement; the line it prints gives the track second to cut the sound from.
"""
import json, math, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
import fight as fc
from fight import MARKS, KEPT

HERE = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(HERE, 'ground.json')))
W, H, TOP = 1400, 788, 30
K = W / 1920
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
_f = {}
def font(n, b=False):
    if (n, b) not in _f: _f[(n, b)] = ImageFont.truetype(BOLD if b else FONT, n)
    return _f[(n, b)]
COL = {'A': (120, 200, 255), 'B': (255, 190, 90), 'C': (255, 110, 110), 'D': (150, 255, 150), 'E': (255, 140, 230), 'F': (255, 240, 120), 'G': (120, 255, 235), 'H': (200, 200, 200)}
STUMPS0 = {1, 3, 6, 7}
TAG = re.compile(r'a-BLOCK|a-BACK|a-FLY|a-DOWN|a-UP|BLOCK|BACK|OVER|THROWN|STRIKE lands|dodged')

def cues(place=None):
    out = fc.rows()
    for c in out: c['tags'] = TAG.findall(c['do'])
    return out, fc.FIRST, fc.LAST

MW = {'fb': (7, 5), 'fa': (3, 2), 'dent': (3, 2), 'hole': (5, 4), 'star': (9, 7), 'crater': (5, 4), 'beam': (2, 1)}
MC = {'beam': (150, 70, 70), 'crater': (95, 80, 70), 'hole': (95, 80, 70), 'star': (95, 80, 70)}

def ground(d, P, small, fallen=(), marks_from=None):
    for s in G['slabs']:
        d.polygon([P(p['x'], p['y']) for p in s['outline']], fill=(40, 43, 52) if s['id'] != 'middle' else (48, 52, 62), outline=(12, 12, 16))
    a, b, c = KEPT['from'], KEPT['to'], KEPT['clear']
    d.rectangle([*P(a[0] - c, a[1] - c), *P(b[0] + c, b[1] + c)], outline=(150, 60, 60))
    d.line([P(*a), P(*b)], fill=(150, 60, 60), width=1)
    d.text(P(a[0] - c + 6, a[1] + c - 26), 'kept ground for the finish and Submit', font=font(10 if small else 11), fill=(190, 85, 85))
    for a, b, kind, _ in (MARKS if marks_from is None else marks_from):
        d.line([P(*a), P(*b)], fill=MC.get(kind, (120, 95, 60)), width=MW[kind][1 if small else 0])
    for i, p in enumerate(G['pillars']):
        x, y = p['x'], p['y']; box = [*P(x - 28, y - 28), *P(x + 28, y + 28)]
        if i in STUMPS0 or i in fallen: d.rectangle(box, outline=(110, 110, 120))
        else: d.rectangle(box, fill=(150, 152, 165), outline=(230, 230, 240))
        d.text(P(x + 32, y - 30), str(i), font=font(10 if small else 12), fill=(170, 170, 180))
    x, y = P(960, 650); d.rectangle([x - 12, y - 5, x + 12, y + 5], outline=(240, 200, 60))

def sheet(path, place=None):
    cs, b0, b1 = cues(place)
    def P(x, y): return (x * K, TOP + y * K)
    im = Image.new('RGB', (W, TOP + H), (22, 24, 30)); d = ImageDraw.Draw(im)
    ground(d, P, False)
    for who in (0, 2):
        for i in range(len(cs) - 1):
            p, q = cs[i]['pos'], cs[i + 1]['pos']
            if (p[who], p[who + 1]) == (q[who], q[who + 1]): continue
            d.line([P(p[who], p[who + 1]), P(q[who], q[who + 1])], fill=COL[cs[i + 1]['k']], width=6 if who == 0 else 2)
    for c in cs:
        bx, by, ax, ay, note = c['pos']; col = COL[c['k']]
        x, y = P(ax, ay); d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=col, outline=(0, 0, 0))
        if 'hit' in note.split(): d.ellipse([x - 8, y - 8, x + 8, y + 8], outline=(255, 255, 255))
        x, y = P(bx, by); d.rectangle([x - 6, y - 6, x + 6, y + 6], fill=col, outline=(0, 0, 0))
    seen = set(); placed = []
    for c in cs:
        if c['shot'] in seen: continue
        seen.add(c['shot']); bx, by, ax, ay, note = c['pos']; x, y = P(ax, ay); tx, ty = x + 7, y - 16
        for _ in range(12):
            if all(abs(tx - px) > 30 or abs(ty - py) > 11 for px, py in placed): break
            ty -= 12
        placed.append((tx, ty)); d.text((tx, ty), c['shot'], font=font(11, True), fill=COL[c['k']], stroke_width=2, stroke_fill=(0, 0, 0))
    d.rectangle([0, 0, W, TOP], fill=(0, 0, 0))
    d.text((8, 7), f'FIGHT PLAN, seen from above, track bars {b0} to {b1} (a blocking aid, not film pictures; places PLANNED). Squares, thick line: boss. Dots, thin line: arrow. White ring: a blow lands or is stopped.', font=font(11), fill=(235, 235, 235))
    x = 8; y = TOP + H - 20
    for k in 'ABCDEFGH':
        t = f'{k} {fc.NAMES[k]}'; d.rectangle([x, y + 2, x + 10, y + 12], fill=COL[k]); d.text((x + 14, y), t, font=font(11), fill=(235, 235, 235), stroke_width=2, stroke_fill=(0, 0, 0)); x += 24 + d.textlength(t, font=font(11))
    im.save(path); print('SHEET', path, im.size, round(im.size[0] * im.size[1] / 1e6, 3), 'MP', 'cues', len(cs), 'bars', b0, b1)

def lerp(a, b, t): return a + (b - a) * t

def draw(cs, i, beats, beat_s, fps, size, bpm, label_t):
    sw, sh = size; k2 = sw / 1920
    def Q(x, y): return (x * k2, y * k2)
    c = cs[i]; nx = cs[i + 1] if i + 1 < len(cs) else None
    u = 0.0 if nx is None else min(1.0, max(0.0, (beats - c['beats']) / max(1e-9, nx['beats'] - c['beats'])))
    e = 1 - (1 - u) ** 3
    p = c['pos']; q = nx['pos'] if nx else p
    bx, by, ax, ay = (lerp(p[j], q[j], e) for j in range(4))
    notes = [set(x['pos'][4].split()) for x in cs[:i + 1]]
    fallen = {int(n[1]) for s in notes for n in s if re.fullmatch(r'p\d', n)}
    shots = {x['shot'] for x in cs[:i + 1]}
    im = Image.new('RGB', size, (22, 24, 30)); d = ImageDraw.Draw(im)
    ground(d, Q, True, fallen, [m for m in MARKS if m[3] in shots])
    col = COL[c['k']]; note = notes[-1]; since = (beats - c['beats']) * beat_s * fps
    # the boss: an octagon with a notch for the helm, turned to him
    x, y = Q(bx, by); r = 100 * k2; ang = math.atan2(ay - by, ax - bx)
    fill = (95, 45, 45) if 'bdown' in note else (150, 60, 55)
    d.regular_polygon((x, y, r), 8, fill=fill, outline=(255, 160, 140) if 'airb' not in note else (255, 255, 255))
    d.line([(x, y), (x + math.cos(ang) * r * 1.35, y + math.sin(ang) * r * 1.35)], fill=(255, 190, 170), width=5)
    d.text((x - 15, y + 8), 'BOSS', font=font(10, True), fill=(255, 220, 210))
    if 'bdown' in note: d.text((x - 17, y - 18), 'DOWN', font=font(10, True), fill=(255, 255, 255))
    if 'airb' in note: d.text((x - 24, y - 18), 'IN AIR', font=font(10, True), fill=(255, 255, 255))
    # the arrow: a cursor shape turned to the boss
    x, y = Q(ax, ay); a2 = math.atan2(by - ay, bx - ax); r = 13 if 'air' in note else 11
    pts = [(x + math.cos(a2) * r, y + math.sin(a2) * r), (x + math.cos(a2 + 2.5) * r, y + math.sin(a2 + 2.5) * r), (x + math.cos(a2 - 2.5) * r, y + math.sin(a2 - 2.5) * r)]
    d.polygon(pts, fill=(255, 255, 255), outline=(0, 0, 0))
    if 'air' in note: d.ellipse([x - 17, y - 17, x + 17, y + 17], outline=(255, 255, 255))
    if 'hit' in note and since < 5:
        near = math.hypot(p[0] - p[2], p[1] - p[3]) < 260
        hx, hy = Q(lerp(p[2], p[0], 0.45), lerp(p[3], p[1], 0.45)) if near else Q(p[2], p[3])
        rr = 12 + 8 * since; d.ellipse([hx - rr, hy - rr, hx + rr, hy + rr], outline=(255, 255, 255), width=3)
    if c['tags'] and since < 0.6 * fps:
        tx, ty = Q(p[2], p[3]); t = '  '.join(c['tags'])
        tw = d.textlength(t, font=font(20, True)); tx = min(max(6, tx - tw / 2), sw - tw - 6); ty = max(52, ty - 46)
        d.text((tx, ty), t, font=font(20, True), fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    d.rectangle([0, 0, sw, 46], fill=(0, 0, 0)); d.rectangle([0, sh - 20, sw, sh], fill=(0, 0, 0))
    bar = int(beats // 4) + 1; bt = int(beats % 4) + 1
    d.text((8, 3), f'bar {bar}.{bt}', font=font(22, True), fill=col)
    for b in range(4):
        cx = 150 + b * 18; d.ellipse([cx, 9, cx + 12, 21], fill=col if b + 1 == bt else (60, 60, 60))
    d.text((236, 6), f"{c['k']}  {c['name']}   shot {c['shot']}", font=font(15, True), fill=col)
    d.text((sw - 150, 6), label_t, font=font(13), fill=(200, 200, 200))
    d.text((8, 28), f"{c['label']}  {c['do']}"[:140], font=font(13), fill=(240, 240, 240))
    d.text((8, sh - 17), f'ROUGH BLOCKING 3 (sheet 3c): a plan from above with marks, not film pictures. Track at {bpm:g} beats a minute. Places planned. Tags: what the boss answers / how the arrow (a-) is knocked.', font=font(10), fill=(200, 200, 200))
    return im

def video(out, place, bpm, bar1, fps=30, contact=None, size=(960, 540)):
    cs, b0, b1 = cues(place); beat_s = 60.0 / bpm
    beats0 = (b0 - 1) * 4; beats1 = b1 * 4; total = (beats1 - beats0) * beat_s; n = int(round(total * fps))
    t0 = bar1 + beats0 * beat_s
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{size[0]}x{size[1]}', '-r', str(fps), '-i', '-', '-an',
                           '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    i = 0
    for f in range(n):
        beats = beats0 + (f / fps) / beat_s
        while i + 1 < len(cs) and cs[i + 1]['beats'] <= beats + 1e-6: i += 1
        ff.stdin.write(draw(cs, i, beats, beat_s, fps, size, bpm, f'track {t0 + f / fps:7.2f} s').tobytes())
    ff.stdin.close(); rc = ff.wait()
    print(f'VIDEO {out} frames {n} at {fps} a second, {total:.3f} s, track from {t0:.3f} s to {t0 + total:.3f} s (bars {b0} to {b1}), ffmpeg {rc}')
    if contact:
        tw, th, cols, rows = 233, 131, 6, 6; per = cols * rows
        for s0 in range(0, len(cs), per):
            part = cs[s0:s0 + per]; r = (len(part) + cols - 1) // cols
            im = Image.new('RGB', (cols * tw + 2, 22 + r * th), (0, 0, 0)); d = ImageDraw.Draw(im)
            d.text((6, 4), f'ROUGH BLOCKING 3 (sheet 3c), contact sheet {s0 // per + 1}: one tile per cue at its contact, cues {s0 + 1} to {s0 + len(part)} of {len(cs)}. Track bar.beat on each tile. Plan from above, not film pictures.', font=font(11), fill=(235, 235, 235))
            for j, c in enumerate(part):
                ci = s0 + j; b = c['beats'] + min(0.12, 2.0 / fps / beat_s)
                t = draw(cs, ci, b, beat_s, fps, size, bpm, '').crop((0, 46, size[0], size[1] - 20)).resize((tw - 2, th - 2), Image.LANCZOS)
                x, y = (j % cols) * tw + 2, 22 + (j // cols) * th; im.paste(t, (x, y)); dd = ImageDraw.Draw(im)
                dd.text((x + 3, y + 2), f"{c['label']} {c['shot']}", font=font(11, True), fill=COL[c['k']], stroke_width=2, stroke_fill=(0, 0, 0))
                dd.text((x + 3, y + th - 17), ' '.join(c['tags'])[:34], font=font(10, True), fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
            pth = f'{contact}-{s0 // per + 1}.png'; im.save(pth); print('CONTACT', pth, im.size, round(im.size[0] * im.size[1] / 1e6, 3), 'MP')

if __name__ == '__main__':
    a = sys.argv
    def opt(n, d=None): return a[a.index(n) + 1] if n in a else d
    if a[1] == 'sheet': sheet(a[2])
    else: video(a[2], None, fc.BPM, fc.BAR1, int(opt('--fps', 60)), opt('--contact'))

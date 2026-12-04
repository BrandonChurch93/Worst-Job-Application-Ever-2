#!/usr/bin/env python3
# rough.py PLAN.json : lays a rough pass (10 pictures a second, 960 by 540) from held video parts, drawn pieces and plain cards.
# Reads only; writes into the plan's "out". No draw. Segments, in order:
#  {"held": VIDEO, "from": played, "to": played, "step": 6}           pictures of a 30-a-second video that holds the even played frames
#  {"piece": MP4, "n0": first n, "step": 6, "count": N or null}        a drawn span, picture k is n0 + step*k
#  {"card": "words", "n0": a, "n1": b, "step": 6}                      a plain card for a hole, one picture for each n on the grid
#  any segment may carry "note": words burned small into the lower left of its first "note_for" (10) pictures laid
#  any segment may carry "counter": "n" to burn n small into the lower left corner (with "tag": a name before it), "drop": [a, b] to leave out n in a..b, "only": [a, b] to lay only n in a..b
# Optional "crf" (20). Optional "sound": {"wav": FILE, "start": seconds of the wav that sit on the first picture, "cuts": [[a, b], ...] seconds of the wav left out}
import sys, json, subprocess, hashlib, time, numpy as np
from PIL import Image, ImageDraw, ImageFont
W, H = 960, 540
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13); FC = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
def dec(cmd):
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
    assert p.wait() == 0, cmd
def held(v, a, b, step):
    idx = [f // 2 for f in range(a, b + 1, step)]; assert all(f % 2 == 0 for f in range(a, b + 1, step))
    sel = f"select='between(n,{idx[0]},{idx[-1]})*not(mod(n-{idx[0]},{step // 2}))'"
    return dec(['ffmpeg', '-nostdin', '-v', 'error', '-i', v, '-vf', sel, '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
def piece(v): return dec(['ffmpeg', '-nostdin', '-v', 'error', '-i', v, '-vf', f'scale={W}:{H}', '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
def card(words):
    im = Image.new('RGB', (W, H), (40, 40, 44)); d = ImageDraw.Draw(im); y = H // 2 - 14 * len(words.split('\n'))
    for l in words.split('\n'): d.text(((W - FC.getlength(l)) / 2, y), l, font=FC, fill=(235, 235, 235)); y += 30
    return np.array(im)
def stamp(a, n, tag=''):
    im = Image.fromarray(a); d = ImageDraw.Draw(im); t = (tag + '   ' if tag else '') + f'n {n}'; w = int(F.getlength(t)) + 8
    d.rectangle([6, H - 24, 6 + w, H - 6], fill=(0, 0, 0)); d.text((10, H - 23), t, font=F, fill=(255, 255, 255)); return np.array(im)
def note(a, t):
    im = Image.fromarray(a); d = ImageDraw.Draw(im); w = int(F.getlength(t)) + 8
    d.rectangle([6, H - 50, 6 + w, H - 32], fill=(0, 0, 0)); d.text((10, H - 49), t, font=F, fill=(255, 255, 255)); return np.array(im)
plan = json.load(open(sys.argv[1])); out = plan['out']; t0 = time.time(); log = []
enc = ['ffmpeg', '-nostdin', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-framerate', '10', '-i', '-']
snd = plan.get('sound')
if snd:
    cuts = sorted(snd.get('cuts', [])); keep = []; t = max(0.0, snd.get('start', 0.0)); lead = max(0.0, -snd.get('start', 0.0))  # a start below nought: that much silence before the wav
    for a, b in cuts:
        if b <= t: continue
        if a > t: keep.append((t, a))
        t = max(t, b)
    keep.append((t, None))
    parts = ';'.join(f"[1:a]atrim=start={a:.6f}" + (f":end={b:.6f}" if b is not None else '') + f",asetpts=PTS-STARTPTS[a{i}]" for i, (a, b) in enumerate(keep))
    fc = parts + ';' + ''.join(f'[a{i}]' for i in range(len(keep))) + (f'concat=n={len(keep)}:v=0:a=1[ac];[ac]adelay={lead * 1000:.3f}:all=1[a]' if lead else f'concat=n={len(keep)}:v=0:a=1[a]')
    enc += ['-i', snd['wav'], '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', '-shortest']
enc += ['-c:v', 'libx264', '-crf', str(plan.get('crf', 20)), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]
p = subprocess.Popen(enc, stdin=subprocess.PIPE); total = 0
for s in plan['segments']:
    step = s.get('step', 6); drop = s.get('drop'); only = s.get('only'); k = 0; wrote = 0; left = 0
    if 'held' in s: src = held(s['held'], s['from'], s['to'], step); n0 = s['from']; name = f"held {s['from']}-{s['to']}"
    elif 'piece' in s: src = piece(s['piece']); n0 = s['n0']; name = f"piece {s['piece'].split('/')[-1]} from n {n0}"
    else: c = card(s['card']); n0 = s['n0']; src = (c for _ in range(n0, s['n1'] + 1, step)); name = f"card n {n0}-{s['n1']}"
    for a in src:
        n = n0 + step * k; k += 1
        if only and not (only[0] <= n <= only[1]): continue
        if drop and drop[0] <= n <= drop[1]: left += 1; continue
        if s.get('counter'): a = stamp(a, n, s.get('tag', ''))
        if s.get('note') and wrote < s.get('note_for', 10): a = note(a, s['note'])
        p.stdin.write(a.tobytes()); wrote += 1
    if s.get('count') is not None and k != s['count']: log.append(f'  NOT AS PLANNED: {name}: {k} pictures decoded, {s["count"]} awaited')
    log.append(f'{name}: {k} pictures read, {wrote} laid' + (f', {left} left out (n {drop[0]} to {drop[1]})' if drop else '')); total += wrote
p.stdin.close(); rc = p.wait()
b = open(out, 'rb').read()
print('\n'.join(log)); print(f'pictures laid {total} = {total / 10:.1f} s | {out} {len(b)} bytes md5 {hashlib.md5(b).hexdigest()}')
print(f'EXIT rough.py({sys.argv[1]}) {rc} {time.strftime("%a %b %d %H:%M:%S UTC %Y", time.gmtime())} took {time.time() - t0:.0f} s'); sys.exit(rc)

#!/usr/bin/env python3
# gatec.py P55.mp4 SPLICE.json OUTDIR : GATE C. Preview 55 against Preview 54, both decoded. Reads only; writes pictures under OUTDIR.
import sys, os, json, subprocess, numpy as np
P55, SJ, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
P54 = '/dev/shm/thu4/thursday4-silent-words-crf28.mp4'; W, H = 960, 540
sp = json.load(open(SJ)); rng = sp['ranges']; new = set(sp['new'])
def md5s(f):
    r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, '-map', '0:v', '-f', 'framemd5', '-'], capture_output=True, text=True); assert r.returncode == 0 and not r.stderr.strip(), r.stderr[-300:]
    return [l.split(',')[-1].strip() for l in r.stdout.splitlines() if not l.startswith('#')]
a, b = md5s(P54), md5s(P55); print('pictures hashed: Preview 54', len(a), '| Preview 55', len(b))
inr = lambda i: any(x <= i < y for x, y in rng)
dif = [i for i in range(6962) if a[i] != b[i]]
print('pictures whose decoded picture differs from Preview 54:', len(dif), '| of them outside the ranges made again:', sum(1 for i in dif if not inr(i)), '| redrawn pictures', len(new), '| pictures in the ranges made again', sum(y - x for x, y in rng), '| equal to the bit outside them:', sum(1 for i in range(6962) if not inr(i) and a[i] == b[i]), 'of', sum(1 for i in range(6962) if not inr(i)))
same_in = [i for i in range(6962) if inr(i) and i not in new and a[i] == b[i]]; print('not-redrawn pictures inside the ranges made again:', sum(1 for i in range(6962) if inr(i) and i not in new), '| of them equal to the bit:', len(same_in))
def grab(f, idx):
    sel = '+'.join(f'eq(n,{i})' for i in idx)
    r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, '-vf', f"select='{sel}'", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True); assert r.returncode == 0 and len(r.stdout) == len(idx) * W * H * 3, (len(r.stdout), r.stderr[-200:])
    return np.frombuffer(r.stdout, np.uint8).reshape(len(idx), H, W, 3).astype(np.int16)
def cmp(idx, title):
    idx = sorted(set(i for i in idx if 0 <= i < 6962)); A, B = grab(P54, idx), grab(P55, idx); print(title)
    for k, i in enumerate(idx):
        d = np.abs(A[k] - B[k]).max(axis=2); print(f'  played {2*i} (picture {i}){" REDRAWN" if i in new else (" made again, not redrawn" if inr(i) else " copied")}: {int((d>0).sum())} px differ, {int((d>=8).sum())} by 8 levels or more, max {int(d.max())}')
free = [i for i in range(6962) if not inr(i)]; spread = [free[int((k + 0.5) * len(free) / 20)] for k in range(20)]
cmp(spread, 'GATE C, 20 unchanged pictures spread over the film:')
ends = []
runs = []; s = sorted(new)
for i in s:
    if runs and i - runs[-1][1] == 1: runs[-1][1] = i
    else: runs.append([i, i])
print('redrawn runs (played):', [[2 * x, 2 * y] for x, y in runs])
for x, y in runs: ends += [x - 2, x - 1, x, y, y + 1, y + 2]
cmp(ends, 'GATE C, each stretch end with its neighbours (two before, the first; the last, two after):')
nb = [i for i in range(6962) if inr(i) and i not in new]
if nb:
    A, B = grab(P54, nb), grab(P55, nb); d = np.abs(A - B).max(axis=3); px = (d > 0).reshape(len(nb), -1).sum(1); p8 = (d >= 8).reshape(len(nb), -1).sum(1)
    print(f'not-redrawn pictures made again (coded anew): {len(nb)}; px that differ from Preview 54: worst picture {int(px.max())} px; by 8 levels or more: worst {int(p8.max())} px on played {2*nb[int(p8.argmax())]}, pictures with any px by 8 or more: {int((p8>0).sum())}; max level {int(d.max())}')

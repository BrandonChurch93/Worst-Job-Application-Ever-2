#!/usr/bin/env python3
# bbox.py A.mp4 B.mp4 [C.mp4] : where do the ways differ? per-frame bbox of |A-B|>T, the union bbox, and a heat picture.
import sys, subprocess, numpy as np
from PIL import Image
def load(p):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'])
    return np.frombuffer(raw, np.uint8).reshape(-1, 540, 960).astype(np.int16)
V = [load(p) for p in sys.argv[1:]]; n = min(len(v) for v in V); print('frames', [len(v) for v in V])
heat = np.zeros((540, 960)); T = 24
for i in range(n):
    d = np.zeros((540, 960), bool)
    for v in V[1:]: d |= np.abs(V[0][i] - v[i]) > T
    c = int(d.sum()); heat += d
    if c > 30:
        ys, xs = np.where(d); print(i, c, 'x', xs.min(), xs.max(), 'y', ys.min(), ys.max())
    else: print(i, c)
m = heat >= 1
if m.any():
    ys, xs = np.where(m); print('UNION x', xs.min(), xs.max(), 'y', ys.min(), ys.max(), 'pixels', int(m.sum()))
    ys, xs = np.where(heat >= 3); 
    if len(xs): print('3+ frames x', xs.min(), xs.max(), 'y', ys.min(), ys.max())
Image.fromarray((255 * heat / max(1, heat.max())).astype('uint8')).save(sys.argv[1] + '.heat.png')

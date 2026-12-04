#!/usr/bin/env python3
# prejoin.py : ORDER 643/635 checks before the join. Reads only.
import glob, hashlib, re, os, subprocess, sys, tarfile, numpy as np
def lst(ps):
    d = {}
    for p in ps:
        for l in open(p):
            a = l.split()
            if len(a) == 2: d[int(a[0])] = a[1]
    return d
THU = lst(['/tmp/thu/pieces/0/sha256-0-3178.txt', '/tmp/thu/pieces/3180/sha256-3180-3978.txt', '/tmp/thu/pieces/6322/sha256-6322-7738.txt', '/tmp/thu/pieces/12962/sha256-12962-13922.txt'])
WIR = [(1056, 2358), (2816, 3274), (3478, 3754), (3814, 3836), (6322, 7018), (12962, 13564), (13672, 13766)]
def runs(fs):
    out = []
    for f in sorted(fs):
        if out and f == out[-1][1] + 2: out[-1][1] = f
        else: out.append([f, f])
    return ', '.join(f'{a}-{b} ({(b-a)//2+1})' for a, b in out) or 'none'
bad = 0
S = [('1056-3178 mine', '/dev/shm/p55/slice-1056/sha256-1056-3178.txt', 1062), ('3180-3978 email', '/tmp/thu/p55/pieces/3180/sha256-3180-3978.txt', 400), ('6322-7032 email', '/tmp/thu/p55/pieces/6322/sha256-6322-7032.txt', 356), ('12962-13786 shredder', '/tmp/thu/p55/pieces/12962/sha256-12962-13786.txt', 413)]
tot = 0
for name, p, n in S:
    N = lst([p]); dif = [f for f in N if N[f] != THU[f]]; out = [f for f in dif if not any(a <= f <= b for a, b in WIR)]; tot += len(dif)
    print(f'POINT 4 {name}: lines {len(N)} of {n} | differ from Thursday\'s sha256: {len(dif)}: {runs(dif)} | outside wiring\'s seven runs: {len(out)}: {runs(out)}'); bad += len(out) + (len(N) != n)
print('POINT 4 total pictures that differ:', tot)
for name, t, fr in [('past 3958', '/tmp/thu/p55/pieces/3180/on-3960-3978.tar', range(3960, 3980, 2)), ('past 7012', '/tmp/thu/p55/pieces/6322/on-7014-7032.tar', range(7014, 7034, 2)), ('past 13766', '/tmp/thu/p55/pieces/12962/on-13768-13786.tar', range(13768, 13788, 2))]:
    tf = tarfile.open(t); got = {}
    for m in tf.getmembers():
        k = re.search(r'f-(\d+)\.png', m.name)
        if k: b = tf.extractfile(m).read(); got[int(k.group(1))] = (hashlib.sha256(b).hexdigest(), len(b))
    eq = sum(1 for f in fr if f in got and got[f][0] == THU[f]); small = sum(1 for f in got if got[f][1] < 100000)
    print(f'POINT 2 ten {name}: files in the tar {len(got)} | hashed by me, equal to Thursday\'s sha256: {eq} of 10 | under 100k (black): {small}'); bad += (eq != 10) + small
# black check over every picture of the four sessions, on the clips (decoded): a picture counts as black when no px is brighter than 24 of 255
W, H = 960, 540
for name, g, n in [('1056-3178', '/dev/shm/p55/slice-1056/own-1056-3178-p*.mp4', 1062), ('3180-3958', '/tmp/thu/p55/pieces/3180/own-3180-3958-p*.mp4', 390), ('6322-7012', '/tmp/thu/p55/pieces/6322/own-6322-7012-p*.mp4', 346), ('12962-13766', '/tmp/thu/p55/pieces/12962/own-12962-13766-p*.mp4', 403)]:
    c = 0; blk = []; first = int(name.split('-')[0])
    for cl in sorted(glob.glob(g), key=lambda p: int(p.split('-p')[-1].split('.')[0])):
        p = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-i', cl, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
        while True:
            b = p.stdout.read(W * H)
            if len(b) < W * H: break
            if np.frombuffer(b, np.uint8).max() <= 24: blk.append(first + 2 * c)
            c += 1
        assert p.wait() == 0
    print(f'BLACK CHECK clips {name}: pictures decoded {c} of {n} | all-black: {len(blk)} {blk[:10]}'); bad += len(blk) + (c != n)
png = glob.glob('/dev/shm/p55/slice-1056/frames/*.png'); small = [p for p in png if os.path.getsize(p) < 100000]
print(f'BLACK CHECK my PNG files 1056-3178: {len(png)} files | under 100k: {len(small)}'); bad += len(small)
print('PREJOIN', 'CLEAN' if bad == 0 else f'NOT CLEAN ({bad})'); sys.exit(1 if bad else 0)

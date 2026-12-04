#!/usr/bin/env python3
# p55join.py PLAN.json : Preview 55 = Preview 54 with redrawn stretches spliced in (ASM's own, scratch; reads Preview 54, writes only under OUT).
# PLAN: {"out": dir, "name": str, "runs": [{"a": first played, "b": last played, "clips": glob, "first": played frame of the clips' first picture}]}
# Way: Preview 54's video is cut at its own key pictures; every group of pictures holding no redrawn picture is copied bit for bit;
# each group range holding redrawn pictures is made again the Thursday way: source pictures (redrawn: the new crf-16 clips; others: Thursday's join) -> lossless -> captions laid (crf 16) -> crf 28, -g 30.
import sys, os, json, glob, subprocess, bisect, struct, hashlib
plan = json.load(open(sys.argv[1])); OUT = plan['out']; os.makedirs(OUT, exist_ok=True)
P54 = '/dev/shm/thu4/thursday4-silent-words-crf28.mp4'; OLD = '/tmp/thu/join/thursday1-silent.mp4'
LIST = '/tmp/thu/cap3/out/work/captions-thu3/thu4-film.json'; REPO = '/tmp/thu/cap3'; W, H = 960, 540; FB = W * H * 3 // 2
def sh(cmd, **k): return subprocess.run(cmd, **k)
def count(f): return int(sh(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip())
keys = [int(l) for l in open('/tmp/thu/p55/p54-keys.txt')]
def raw(src, i0, n, concat=False):
    cmd = ['ffmpeg', '-nostdin', '-v', 'error'] + (['-f', 'concat', '-safe', '0'] if concat else []) + ['-i', src, '-vf', f"select='between(n,{i0},{i0+n-1})'", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-']
    r = sh(cmd, capture_output=True); assert r.returncode == 0 and len(r.stdout) == n * FB, (src, i0, n, len(r.stdout) // FB, r.stderr[-300:])
    return r.stdout
# which pictures are redrawn, and from where
new = {}
for k, r in enumerate(plan['runs']):
    cl = sorted(glob.glob(r['clips']), key=lambda p: int(p.split('-p')[-1].split('.')[0])); assert cl, r
    lst = f'{OUT}/run{k}.txt'; open(lst, 'w').write(''.join(f"file '{c}'\n" for c in cl)); r['list'] = lst; r['n'] = sum(count(c) for c in cl)
    for f in range(r['a'] + (r['a'] & 1), r['b'] + 1, 2):
        j = (f - r['first']) // 2; assert 0 <= j < r['n'], (r, f); new[f // 2] = (k, j)
# group ranges of Preview 54 that hold a redrawn picture
rng = []
for i in sorted(new):
    q = bisect.bisect_right(keys, i); k0 = keys[q - 1]; k1 = keys[q] if q < len(keys) else 6962
    if rng and rng[-1][1] >= k0: rng[-1][1] = max(rng[-1][1], k1)
    else: rng.append([k0, k1])
print('redrawn pictures', len(new), '| group ranges made again (pictures):', rng, '| pictures in them', sum(b - a for a, b in rng), '| of those not redrawn', sum(b - a for a, b in rng) - len(new))
segs = []
for (k0, k1) in rng:
    s = f'{OUT}/src-{k0}-{k1}.mkv'; i = k0
    enc = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'ffv1', s], stdin=subprocess.PIPE)
    while i < k1:  # runs of same source
        j = i; i0 = i; src = new.get(i, None)
        while j < k1 and ((new.get(j) is None) == (src is None)) and (src is None or (new[j][0] == src[0] and new[j][1] - src[1] == j - i)): j += 1
        while i < j:  # at most 150 pictures in memory at a time
            n = min(150, j - i); enc.stdin.write(raw(OLD, i, n) if src is None else raw(plan['runs'][src[0]]['list'], src[1] + (i - i0), n, concat=True)); i += n
    enc.stdin.close(); rc = enc.wait(); assert rc == 0 and count(s) == k1 - k0, s
    w = f'{OUT}/words-{k0}-{k1}.mp4'
    r = sh(['python3', '/tmp/cap/waya.py', '--lay', LIST, REPO, s, w, str(k0 * 2)], capture_output=True, text=True); assert r.returncode == 0 and count(w) == k1 - k0, (w, r.stdout[-300:], r.stderr[-300:])
    n = f'{OUT}/new-{k0}-{k1}.mp4'
    r = sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', w, '-map', '0:v', '-an', '-c:v', 'libx264', '-crf', '28', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-g', '30', '-movie_timescale', '15360', n]); assert r.returncode == 0 and count(n) == k1 - k0, n
    segs.append(n); print('made again', k0, k1, 'played', k0 * 2, k1 * 2 - 2, os.path.getsize(n), 'bytes', flush=True)
# cut Preview 54 at the range ends, copy
cuts = sorted({k for a, b in rng for k in (a, b) if 0 < k < 6962})
for f in glob.glob(f'{OUT}/k*.mp4'): os.remove(f)
r = sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', P54, '-map', '0:v', '-c', 'copy', '-f', 'segment', '-segment_frames', ','.join(map(str, cuts)), '-reset_timestamps', '1', '-segment_format', 'mp4', '-segment_format_options', 'movie_timescale=15360', f'{OUT}/k%03d.mp4']); assert r.returncode == 0
bounds = [0] + cuts + [6962]; parts = []
for q in range(len(bounds) - 1):
    a, b = bounds[q], bounds[q + 1]; kf = f'{OUT}/k{q:03d}.mp4'; assert count(kf) == b - a, (kf, count(kf), a, b)
    parts.append(f'{OUT}/new-{a}-{b}.mp4' if [a, b] in rng else kf)
lst = f'{OUT}/splice.txt'; open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
out = f"{OUT}/{plan['name']}.mp4"
r = sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-auto_convert', '0', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movie_timescale', '15360', '-movflags', '+faststart', out]); print('SPLICE EXIT', r.returncode, '| pictures', count(out), 'of 6962 |', os.path.getsize(out), 'bytes | md5', hashlib.md5(open(out, 'rb').read()).hexdigest(), '|', out)
json.dump({'ranges': rng, 'new': sorted(new), 'parts': parts}, open(f'{OUT}/splice.json', 'w'))

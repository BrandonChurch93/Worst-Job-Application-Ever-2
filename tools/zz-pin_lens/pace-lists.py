# SCRATCH, UNREAD (pin_lens): a measuring probe, no part of the film. Makes the pace table and its lists from the rows pace.probe.ts wrote.
#   python3 pace-lists.py ROWS.json OUT.txt [FROM TO]
# A PICTURE is a frame the 30-a-second film shows: an even frame of the scene. His MOVE on a picture is how far his ball's middle went in the picture
# from the picture before, in pixels at 960 by 540; across a cut it is no move. Lists: (a) runs of four pictures or more under 3 pixels; (b) runs of
# six or more under 6; (c) places where his move falls under half the mean of the four pictures before, within two pictures.
import json, math, sys
d = json.load(open(sys.argv[1])); out = open(sys.argv[2], 'w')
lo = int(sys.argv[3]) if len(sys.argv) > 3 else 0; hi = int(sys.argv[4]) if len(sys.argv) > 4 else d['frames'] - 1
R = d['rows']; N = len(R)
names = sorted(d['names'], key=lambda x: x['n'])
def dist(a, b): return math.sqrt(sum((p - q) ** 2 for p, q in zip(a, b)))
def look(r):
    v = [t - e for t, e in zip(r['target'], r['eye'])]; l = math.sqrt(sum(c * c for c in v)) or 1
    return [c / l for c in v]
# cuts: the view's name changes, or the lens leaps (a cut in the picture though the view's name goes on)
eye = [0.0] + [dist(R[i]['eye'], R[i - 1]['eye']) / 96 for i in range(1, N)]
turn = [0.0] + [math.degrees(math.acos(max(-1, min(1, sum(a * b for a, b in zip(look(R[i]), look(R[i - 1])))))))for i in range(1, N)]
cut = [False] * N; why = [''] * N
for i in range(1, N):
    if R[i]['view'] != R[i - 1]['view']: cut[i] = True; why[i] = 'view ' + R[i]['view'][:2]
    else:
        near = sorted(eye[max(1, i - 6):i] + eye[i + 1:i + 7]); med = near[len(near) // 2] if near else 0
        nt = sorted(turn[max(1, i - 6):i] + turn[i + 1:i + 7]); medt = nt[len(nt) // 2] if nt else 0
        if (eye[i] > 1.5 and eye[i] > 6 * med) or (turn[i] > 12 and turn[i] > 6 * max(medt, 0.3)) or abs(R[i]['fov'] - R[i - 1]['fov']) > 4:
            cut[i] = True; why[i] = 'leap'
def cutin(a, b): return any(cut[i] for i in range(a + 1, b + 1))   # a cut after frame a, up to frame b
def near(n0, n1, pad=4): return [x for x in names if n0 - pad <= x['n'] <= n1 + pad]
def tag(xs): return ', '.join('%s %d (%s)' % (x['name'], x['n'], x['kind']) for x in xs) or 'NONE'
P = list(range(0, N, 2))                       # the pictures
mv = {}; wd = {}
for n in P:
    if n < 2 or cutin(n - 2, n) or 'x' not in R[n] or 'x' not in R[n - 2]: mv[n] = None; wd[n] = None
    else:
        mv[n] = dist((R[n]['x'], R[n]['y']), (R[n - 2]['x'], R[n - 2]['y'])); wd[n] = dist(R[n]['ball'], R[n - 2]['ball']) / 2
tb = {n: (R[n].get('rel2') if n >= 2 and 'x' in R[n] else None) for n in P}   # his move against the table in the picture (cuts do not matter to it)
w = out.write
w('HIS PACE IN THE PICTURE, by projection (pin_lens). %s, frames %d to %d of the scene (60 a second). A picture = an even frame (the film, 30 a second).\n' % (sys.argv[1], lo, hi))
w('n  seq view | across down (parts of width, height) | size (share of height) | move from the frame before, pixels at 960x540 | on pictures: move from the picture before, pixels | on pictures: his move AGAINST THE TABLE in the picture, pixels | in the world, balls a frame | cut | names of the take on this frame\n')
for n in range(lo, hi + 1):
    r = R[n]; here = ' '.join('%s(%s)' % (x['name'], x['kind']) for x in names if x['n'] == n)
    m1 = '' if n < 1 or cut[n] else '%6.2f' % dist((r['x'], r['y']), (R[n - 1]['x'], R[n - 1]['y']))
    m2 = ('%6.2f' % mv[n] if mv[n] is not None else '   cut') if n % 2 == 0 else ''
    w2 = ('%.3f' % wd[n] if wd[n] is not None else '') if n % 2 == 0 else ''
    m3 = ('%6.2f' % tb[n] if tb[n] is not None else '') if n % 2 == 0 else ''
    w('%3d %s %-18s | %.3f %.3f | %.3f | %6s | %6s | %6s | %5s | %-8s | %s\n' % (n, r['seq'], r['view'], r['x'] / 960, r['y'] / 540, r['size'], m1, m2, m3, w2, why[n], here))
def runs(limit, least):
    res = []; cur = []
    for n in P:
        if lo <= n <= hi and mv[n] is not None and mv[n] < limit: cur.append(n)
        else:
            if len(cur) >= least: res.append(cur)
            cur = []
    if len(cur) >= least: res.append(cur)
    return res
def say(title, rs):
    w('\n' + title + '\n')
    for c in rs:
        ms = [mv[n] for n in c]; ws = [wd[n] for n in c]
        ts = [tb[n] for n in c]
        w('  %3d to %3d: %2d pictures, move mean %.2f most %.2f pixels; against the table mean %.1f pixels; world mean %.3f balls a frame; size %.3f; %s; names: %s\n' % (c[0], c[-1], len(c), sum(ms) / len(ms), max(ms), sum(ts) / len(ts), sum(ws) / len(ws), R[c[0]]['size'], R[c[0]]['view'], tag(near(c[0] - 2, c[-1]))))
A = runs(3, 4); B = runs(6, 6)
say('(a) RUNS OF FOUR PICTURES OR MORE WITH HIS MOVE UNDER 3 PIXELS A PICTURE', A)
say('(b) RUNS OF SIX PICTURES OR MORE WITH HIS MOVE UNDER 6 PIXELS A PICTURE', B)
w('\n(c) PLACES WHERE HIS MOVE FALLS UNDER HALF THE MEAN OF THE FOUR PICTURES BEFORE, WITHIN TWO PICTURES (only where that mean is 3 pixels or more)\n')
last = -99; C = []
for n in P:
    if not (lo <= n <= hi): continue
    b4 = [mv.get(n - 2 * k) for k in (1, 2, 3, 4)]
    if any(v is None for v in b4): continue
    mean = sum(b4) / 4
    if mean < 3: continue
    hit = None
    for m in (n, n + 2):
        if mv.get(m) is None: break
        if mv[m] < 0.5 * mean: hit = m; break
    if hit is None or hit <= last + 2:
        if hit is not None: last = max(last, hit)
        continue
    last = hit
    wm = sum(wd[n - 2 * k] for k in (1, 2, 3, 4)) / 4
    who = 'the take slows him' if wd[hit] < 0.5 * wm else ('the lens alone' if wd[hit] > 0.8 * wm else 'both')
    cause = near(hit - 2, hit); cuts = [i for i in range(hit - 4, min(N, hit + 5)) if i > 0 and cut[i]]
    still = sum(1 for k in range(0, 12) if mv.get(hit + 2 * k) is not None and mv[hit + 2 * k] < 0.5 * mean)
    run = 0
    while mv.get(hit + 2 * run) is not None and mv[hit + 2 * run] < 0.5 * mean: run += 1
    C.append((hit, mean, mv[hit], wm, wd[hit], who, cause, cuts, run))
    w('  %3d: move %.1f after a mean of %.1f pixels; against the table %.1f after %.1f; world %.3f after %.3f balls a frame (%s); stays under half for %d pictures; %s; names: %s%s\n' % (hit, mv[hit], mean, tb[hit], sum(tb[hit - 2 * k] for k in (1, 2, 3, 4)) / 4, wd[hit], wm, who, run, R[hit]['view'], tag(cause), ('; cut at ' + ','.join(map(str, cuts))) if cuts else ''))
w('\n(a2) RUNS OF FOUR PICTURES OR MORE WHERE BOTH his move in the picture AND his move against the table are under 3 pixels (he and the table still together)\n')
cur = []
def flush(cur):
    if len(cur) >= 4: w('  %3d to %3d: %2d pictures; world mean %.3f balls a frame; size %.3f; %s; names: %s\n' % (cur[0], cur[-1], len(cur), sum(wd[n] for n in cur) / len(cur), R[cur[0]]['size'], R[cur[0]]['view'], tag(near(cur[0] - 2, cur[-1]))))
for n in P:
    if lo <= n <= hi and mv[n] is not None and mv[n] < 3 and tb[n] is not None and tb[n] < 3: cur.append(n)
    else: flush(cur); cur = []
flush(cur)
w('\n(c2) PLACES WHERE HIS MOVE AGAINST THE TABLE in the picture falls under half the mean of the four pictures before, within two pictures (mean 3 pixels or more)\n')
last = -99; C2 = []
for n in P:
    if not (lo <= n <= hi): continue
    b4 = [tb.get(n - 2 * k) for k in (1, 2, 3, 4)]
    if any(v is None for v in b4): continue
    mean = sum(b4) / 4
    if mean < 3: continue
    hit = None
    for m in (n, n + 2):
        if tb.get(m) is None: break
        if tb[m] < 0.5 * mean: hit = m; break
    if hit is None or hit <= last + 2:
        if hit is not None: last = max(last, hit)
        continue
    last = hit
    run = 0
    while tb.get(hit + 2 * run) is not None and tb[hit + 2 * run] < 0.5 * mean: run += 1
    wm = [dist(R[hit - 2 * k]['ball'], R[hit - 2 * k - 2]['ball']) / 2 for k in (1, 2, 3, 4)]; wh = dist(R[hit]['ball'], R[hit - 2]['ball']) / 2
    who = 'the take slows him' if wh < 0.5 * sum(wm) / 4 else ('the lens alone (it draws off or widens)' if wh > 0.8 * sum(wm) / 4 else 'both')
    cause = near(hit - 2, hit); cuts = [i for i in range(hit - 4, min(N, hit + 5)) if i > 0 and cut[i]]
    C2.append((hit, run, who, cause, cuts))
    w('  %3d: %.1f after a mean of %.1f pixels; world %.3f after %.3f balls a frame (%s); under half for %d pictures; his move in the picture there %s; %s; names: %s%s\n' % (hit, tb[hit], mean, wh, sum(wm) / 4, who, run, ('%.1f' % mv[hit]) if mv[hit] is not None else 'cut', R[hit]['view'], tag(cause), ('; cut at ' + ','.join(map(str, cuts))) if cuts else ''))
none2 = [c for c in C2 if not c[3] and not c[4]]
w('NONE ROWS of (c2): %d of %d: %s\n' % (len(none2), len(C2), ', '.join('%d (%d pictures, %s)' % (c[0], c[1], c[2]) for c in none2)))
w('\nCUTS AND LEAPS: ' + ', '.join('%d (%s)' % (i, why[i]) for i in range(N) if cut[i]) + '\n')
none = [c for c in C if not c[6] and not c[7]]
w('NONE ROWS of (c): %d of %d: %s\n' % (len(none), len(C), ', '.join('%d (%d pictures, %s)' % (c[0], c[8], c[5]) for c in none)))
out.close()

import sys, json, glob, os
sys.path.insert(0, '.')
from lib import *
SPF = 800
a = json.load(open('pin/mix/film-lower.json')); b = json.load(open('pin/mix/film-notouch.json'))
t = [p for p in a['placed'] if p['cue'].startswith('touch-')]
take = {os.path.basename(f)[:-4]: sf.read(f, dtype='float64')[0] for f in glob.glob('pin/ts/*.wav')}
take = {k: (v.mean(axis=1) if v.ndim > 1 else v) for k, v in take.items()}
fr = sorted(p['frame'] for p in t)
inrun = [p for p in t if sum(1 for f in fr if abs(f - p['frame']) <= 30) > 5]
print('(a) touch sounds %d; cents 0 on %d; length in the mix equal to the length of its take on %d; in a run of more than five a second (more than 5 touch sounds within half a second either side) %d, cents 0 on %d of those' % (
    len(t), sum(1 for p in t if p['cents'] == 0), sum(1 for p in t if abs(p['seconds'] * SR - len(take[p['id']])) < 1.5), len(inrun), sum(1 for p in inrun if p['cents'] == 0)))
print('    takes used per kind:', {k: sorted({p['id'] for p in t if p['cue'] == k}) for k in sorted({p['cue'] for p in t})})
ga = 10 ** (a['gainDb'] / 20); gb = 10 ** (b['gainDb'] / 20)
def rd(n, f0, f1): return sf.read('pin/mix/film-%s.wav' % n, start=f0 * SPF, stop=f1 * SPF, dtype='float64')[0]
on = rd('lower', 6240, 6990); off = rd('notouch', 6240, 6990); d = on / ga - off / gb
allp = sorted((p['sample'], p['sample'] + int(p['seconds'] * SR)) for p in a['placed'] if p['kind'] == 'cue')
cs = []; lone = 0
for p in t:
    s = p['sample'] - 6240 * SPF; x = take[p['id']]
    if s < 0 or s + len(x) > len(d): continue
    if sum(1 for q in t if q is not p and q['sample'] < p['sample'] + len(x) and q['sample'] + int(q['seconds'] * SR) > p['sample']) > 0: continue
    lone += 1; seg = d[s:s + len(x)]; m = seg[:, 0] + seg[:, 1]
    c = float(np.dot(m, x) / (np.linalg.norm(m) * np.linalg.norm(x) + 1e-30)); cs.append(c)
cs = np.array(cs)
print('    in the mix itself (with the hits minus without, frames 6240 to 6990): %d touch sounds overlap no other touch; each set against its take at the same length and no shift, the two agree (1 is the same shape) at least %.4f, median %.4f; under 0.99: %d' % (lone, cs.min(), float(np.median(cs)), int((cs < 0.99).sum())))
def fig(name, y):
    m = measure(y.mean(axis=1) if y.ndim > 1 else y, SR)
    print('    %-58s %-5s %-12s tonal share %.3f, pitched %5d ms of %5d ms sounding, longest pitched stretch %4d ms' % (name, m['cls'], m['kind'], m['tonalShare'], m['pitchedMs'], max(m['longWindow']['activeMs'], m['shortWindow']['activeMs']), m['longestPitchedMs']))
print('(b) the pitch measure with no model (c19/pitchlib.py):')
fig('frames 6240 to 6990, hits off', off); fig('frames 6240 to 6990, hits on', on); fig('frames 6240 to 6990, the hits alone (on minus off)', d)
i0, i1 = (6840 - 6240) * SPF, (6870 - 6240) * SPF
fig('frames 6840 to 6870, hits off', off[i0:i1]); fig('frames 6840 to 6870, hits on', on[i0:i1]); fig('frames 6840 to 6870, the hits alone', d[i0:i1])
i0, i1 = (6600 - 6240) * SPF, (6960 - 6240) * SPF
fig('frames 6600 to 6960, hits off', off[i0:i1]); fig('frames 6600 to 6960, hits on', on[i0:i1]); fig('frames 6600 to 6960, the hits alone', d[i0:i1])

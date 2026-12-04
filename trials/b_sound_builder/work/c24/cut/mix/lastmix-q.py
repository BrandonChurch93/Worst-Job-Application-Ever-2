import json, sys, glob
import numpy as np, soundfile as sf
N = sys.argv[1]; SR = 48000; SPF = 800
db = lambda p: round(10 * np.log10(max(float(p), 1e-20)), 1)
pk = lambda y: round(20 * np.log10(max(float(np.abs(y).max()), 1e-12)), 1)
lv = lambda y: db((y ** 2).sum(axis=1).mean())
def win(o, ms=400):
    w = int(SR * ms / 1000); c = np.concatenate([[0], np.cumsum((o ** 2).sum(axis=1))]); return (c[w:] - c[:-w]) / w
F = glob.glob('ONE-SOUND-FILE_%s_*.flac' % N)[0]; NA = glob.glob('NARRATOR-ONLY_*_a4eee659-wait_*.flac')[0]
J = json.load(open('one-%s.json' % N)); g = 10 ** (J['gainDb'] / 20)
y = sf.read(F, start=0, frames=3700 * SPF, dtype='float64')[0]; n = sf.read(NA, start=0, frames=3700 * SPF, dtype='float64')[0]
pre = y / g; rest = pre - n; out = {}
S = lambda a, b: slice(int(a * SPF), int(b * SPF))
# line 5
v5 = n[S(3222, 3465)]; L5 = len(v5)
def place(v, start, label):
    r = rest[int(start * SPF):int(start * SPF) + len(v)]; pv, pr = win(v), win(r); d = 10 * np.log10(np.maximum(pv, 1e-20)) - 10 * np.log10(np.maximum(pr, 1e-20)); ok = 10 * np.log10(np.maximum(pv, 1e-20)) >= 10 * np.log10(pv.max()) - 10; i = int(np.argmin(np.where(ok, d, 1e9)))
    return dict(start=start, end=round(start + len(v) / SPF, 1), restLevelDbBeforeMaster=lv(r), restPeakDbfs=pk(r), voiceDb=lv(v), voiceOverRestDb=round(lv(v) - lv(r), 1), worst400msDb=round(float(d[i]), 1), worst400msFromFrame=round(start + i / SPF, 1))
out['line5'] = {'as laid 3222': place(v5, 3222, ''), 'from 3176': place(v5, 3176, ''), 'from 3180': place(v5, 3180, ''), 'from 3195': place(v5, 3195, '')}
out['line5']['note'] = 'rest under a moved voice is measured with the duck where it stands now (3222 on), not where it would move'
v2 = n[S(1237, 1505)]
out['line2'] = {'as laid 1237': place(v2, 1237, ''), 'from 991': place(v2, 991, '')}
out['span990to1258'] = dict(restLevelDb=lv(rest[S(990, 1258)]), restPeakDbfs=pk(rest[S(990, 1258)]), by=[(a, b, lv(rest[S(a, b)]), pk(rest[S(a, b)])) for a, b in ((990, 996), (996, 1026), (1026, 1056), (1056, 1134), (1134, 1217), (1217, 1237), (1237, 1259))])
# floor of the room tone
w = win(pre[S(1056, 3700)]); k = int(np.argmin(w)); out['quietest400msFrom1056to3700BeforeMaster'] = dict(db=db(w.min()), fromFrame=round(1056 + k / SPF, 1), afterMasterDb=db(w.min() * g * g))
# duck of the rest under line 2
a, b = 1238.3, 1504.4; res = {}
for d in (0, 3, 4, 6, 8):
    k = 10 ** (-d / 20); env = np.ones(len(pre)); att, rel = int(0.08 * SR), int(0.3 * SR); i0, i1 = int(a * SPF), int(b * SPF)
    env[i0 - att:i0] = np.linspace(1, k, att); env[i0:i1] = k; env[i1:i1 + rel] = np.linspace(k, 1, rel)
    r2 = rest * env[:, None]; m2 = (n + r2) * g; sp = S(a, b); pv, pr = win(n[sp]), win(r2[sp]); dd = 10 * np.log10(np.maximum(pv, 1e-20)) - 10 * np.log10(np.maximum(pr, 1e-20)); ok = 10 * np.log10(np.maximum(pv, 1e-20)) >= 10 * np.log10(pv.max()) - 10; i = int(np.argmin(np.where(ok, dd, 1e9)))
    res['%d dB more' % d] = dict(voiceOverRestDb=round(lv(n[sp]) - lv(r2[sp]), 1), worst400msDb=round(float(dd[i]), 1), worstFromFrame=round(a + i / SPF, 1), peakOfTheSpanAfterMasterDbfs=pk(m2[sp]), restPeakAfterMasterDbfs=pk(r2[sp] * g), restLoudest400msAfterMasterDb=db(pr.max() * g * g))
out['duckOfAllButTheVoiceUnderLine2'] = res
json.dump(out, open('LASTMIX-QUESTIONS_%s.json' % N, 'w'), indent=1)
for k, v in out.items(): print(k, json.dumps(v))

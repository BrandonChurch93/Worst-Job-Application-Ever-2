import json, sys, glob
import numpy as np, soundfile as sf
SR = 48000; SPF = 800; S0, S1 = 1134, 2247
db = lambda v: 20 * np.log10(max(float(v), 1e-12))
def win(o, ms=400):
    w = int(SR * ms / 1000); c = np.concatenate([[0], np.cumsum((o ** 2).sum(axis=1))]); return (c[w:] - c[:-w]) / w
narr, _ = sf.read(glob.glob('NARRATOR-ONLY_*_a4eee659-wait_*.flac')[0], start=S0 * SPF, frames=(S1 - S0) * SPF, dtype='float64')
out = {}
for name in sys.argv[1:]:
    J = json.load(open('one-%s.json' % name)); f = glob.glob('ONE-SOUND-FILE_%s_*.flac' % name)[0]
    y, sr = sf.read(f, start=S0 * SPF, frames=(S1 - S0) * SPF, dtype='float64'); g = 10 ** (J['gainDb'] / 20)
    r = y - narr * g; p = win(r); k = int(np.argmax(p)); pk = int(np.argmax(np.abs(r).max(axis=1)))
    out[name] = dict(sceneLessNarratorAfterMaster=dict(peakDbfs=round(db(np.abs(r).max()), 1), peakFrame=round(S0 + pk / SPF, 1), loudest400msDb=round(10 * np.log10(p.max()), 1), loudest400msFromFrame=round(S0 + k / SPF, 1), wholeSceneDb=round(10 * np.log10((r ** 2).sum(axis=1).mean()), 1)))
    print(name, json.dumps(out[name]))
json.dump(out, open('SCENE-REST_%s.json' % sys.argv[-1], 'w'), indent=1)

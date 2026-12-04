import json, glob, numpy as np, soundfile as sf, hashlib
SPF = 800; SR = 48000; F0, F1 = 11906, 12660
N = 'LAST-MIX_laid-bd814772-faa5bc0f_RIDER-line5-on-3194_STAND-IN-seat-and-two-blows'
J = json.load(open('one-%s.json' % N)); f = glob.glob('ONE-SOUND-FILE_%s_*.flac' % N)[0]
y, _ = sf.read(f, start=F0 * SPF, stop=F1 * SPF, dtype='float64')
db = lambda x: round(float(10 * np.log10(max(np.mean((x ** 2).sum(axis=1)), 1e-18))), 1)
pk = lambda x: round(float(20 * np.log10(max(np.abs(x).max(), 1e-12))), 2)
e = int(0.005 * SR)
for tag in ('S', 'R'):
    c = glob.glob('../clips/%s_*tail-closed-on-the-walk_DRAFT.wav' % tag)[0]; s, sr = sf.read(c, dtype='float64'); assert len(s) == len(y)
    d = np.abs(s - y).max(axis=1); d[:e] = 0; d[-e:] = 0; k = np.nonzero(d > 0.002)[0]
    print(tag, 'clip against Thursday\'s lay, same stretch: largest difference', round(float(d.max()), 5), '| samples differing by more than 0.002:', len(k), '| from frame', round(F0 + k[0] / SPF, 2) if len(k) else None, 'to', round(F0 + k[-1] / SPF, 2) if len(k) else None, '| level dB clip', db(s), 'lay', db(y), '| peak dBFS clip', pk(s), 'lay', pk(y))
    for lab, a, b in (('before the cut 11906 to 12106', 11906, 12106), ('cut to fire 12106.1 to 12362', 12106.1, 12362), ('first 400 ms of the blast', 12362, 12386), ('fire to walk 12362 to 12594', 12362, 12594), ('walk on 12594 to 12660', 12594, 12660)):
        i, j = int((a - F0) * SPF), int((b - F0) * SPF); print('   ', lab, '| clip', db(s[i:j]), pk(s[i:j]), '| lay', db(y[i:j]), pk(y[i:j]), '| largest difference', round(float(d[i:j].max()), 5))
L = json.load(open('../CUTLIST-laid-bd814772-faa5bc0f_RIDER-line5-first-3194-for-3222_Lead-314AM.json'))
for o in ('../CUTLIST-7380374e-seven-and-wait.json', '../CUTLIST-a4eee659-seven-and-wait.json'):
    O = json.load(open(o)); key = lambda E: sorted((e['frame'], e['name']) for e in E['events'] if F0 <= e['frame'] < F1)
    print(o, 'events in the stretch equal to Thursday\'s list:', key(O) == key(L), len(key(O)), len(key(L)))
print('Thursday master', J['gainDb'], J['lufs'], J['truePeakDb'])
for n in sorted(glob.glob('one-*.json')):
    g = json.load(open(n)); print(n[:60], g.get('gainDb'), g.get('lufs'), [(l if isinstance(l, str) else l.get('file', '')[-60:] + '@' + str(l.get('frame', l.get('first')))) for l in g.get('layers', [])][:3] if isinstance(g.get('layers'), list) else g.get('layers'))

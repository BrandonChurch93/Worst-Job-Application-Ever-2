import sys, json, hashlib, os
from lib import *
item, f0, f1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); names = sys.argv[4:]
G = 4.83; SPF = 800
def clip(wav, js):
    g = json.load(open(js))['gainDb']; y, sr = sf.read(wav, start=f0 * SPF, stop=f1 * SPF, dtype='float64'); return y * 10 ** ((G - g) / 20)
parts = [('now', clip('../c20/film-03dc-no-narrator-no-dip.wav', '../c20/film-03dc-no-narrator-no-dip.json'))]
for n in names: parts.append((n, clip('scene/film-%s-%s.wav' % (item, n), 'scene/film-%s-%s.json' % (item, n))))
gap = np.zeros((SR, 2)); seq = []; marks = []; at = 0.0
for i, (n, y) in enumerate(parts):
    e = int(0.01 * SR); y[:e] *= np.linspace(0, 1, e)[:, None]; y[-e:] *= np.linspace(1, 0, e)[:, None]
    save('scene/clip-%s-%s.wav' % (item, n), y)
    if i: seq.append(gap); at += 1.0
    marks.append((n, round(at, 2), round(at + len(y) / SR, 2))); seq.append(y); at += len(y) / SR
    m = y.mean(axis=1); print(n, 'clip peak %.3f rms %.1f dBFS' % (np.abs(y).max(), db(rms(m))))
out = 'LISTEN_%s_film-frames-%d-to-%d_now-then-%s.wav' % (item, f0, f1, '-'.join(names)); save(out, np.concatenate(seq))
print(out, os.path.getsize(out), hashlib.sha256(open(out, 'rb').read()).hexdigest()); print(marks)

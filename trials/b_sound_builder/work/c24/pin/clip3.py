import sys, json, hashlib, os
sys.path.insert(0, '.')
from lib import *
f0, f1 = int(sys.argv[1]), int(sys.argv[2]); SPF = 800
def clip(base):
    j = json.load(open(base + '.json')); y, sr = sf.read(base + '.wav', start=f0 * SPF, stop=f1 * SPF, dtype='float64'); return y, j['gainDb'], j['sha256']
parts = [('now', *clip('pin/mix/film-notouch')), ('with-hits', *clip('pin/mix/film-lower'))] + ([('with-hits-and-%s' % sys.argv[3], *clip('pin/mix/film-%s' % sys.argv[3]))] if len(sys.argv) > 3 else [])
gap = np.zeros((SR, 2)); seq = []; marks = []; at = 0.0
for i, (n, y, g, h) in enumerate(parts):
    e = int(0.01 * SR); y[:e] *= np.linspace(0, 1, e)[:, None]; y[-e:] *= np.linspace(1, 0, e)[:, None]
    save('pin/clip-%s.wav' % n, y)
    if i: seq.append(gap); at += 1.0
    marks.append((n, round(at, 2), round(at + len(y) / SR, 2))); seq.append(y); at += len(y) / SR
    m = y.mean(axis=1); print(n, 'film sha256', h[:16], 'master gain %.2f dB' % g, 'clip peak %.3f rms %.2f dBFS' % (np.abs(y).max(), db(rms(m))))

out = 'LISTEN_pinball-%s_film-frames-%d-to-%d_now-then-%s.wav' % ('hits-and-%s_DRAFT' % sys.argv[3] if len(parts) > 2 else 'hits', f0, f1, '-then-'.join(n for n, *_ in parts[1:])); save(out, np.concatenate(seq))
print(out, os.path.getsize(out), hashlib.sha256(open(out, 'rb').read()).hexdigest()); print(marks)

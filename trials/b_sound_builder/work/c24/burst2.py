from lib import *
import hashlib, os
fr = [1679, 1700, 1740, 1766, 1790, 1814, 1838, 1860]; lev = [0, -2, -1, -3]; G = 0.7071 * 10 ** (4.83 / 20)
def lay(get, steps):
    b = np.zeros((fr[-1] - fr[0]) * 800 + int(SR * 2.0))
    for k, f in enumerate(fr):
        x = get(k) * 10 ** ((lev[k % 4] if steps else 0) / 20); i = (f - fr[0]) * 800; b[i:i + len(x)] += x
    return b * G
now = load('turret-cannon'); parts = [('now', lay(lambda k: now, False))]
for d in 'ABC':
    tk = [sf.read('turret/turret-cannon.%s.%d.wav' % (d, k + 1))[0] for k in range(3)]; parts.append((d, lay(lambda k: tk[k % 3], True)))
seq = []; at = 0.0; marks = []
for i, (n, y) in enumerate(parts):
    if i: seq.append(np.zeros(SR)); at += 1
    marks.append((n, round(at, 2), round(at + len(y) / SR, 2))); seq.append(y); at += len(y) / SR; print(n, 'peak %.3f' % np.abs(y).max())
y = np.concatenate(seq); out = 'BURST-TEST_turret-cannon_dry-not-from-the-film_trial-fire-frames-1679-to-1860_now-then-A-B-C.wav'; save(out, np.stack([y, y], axis=1)); print(out, marks)

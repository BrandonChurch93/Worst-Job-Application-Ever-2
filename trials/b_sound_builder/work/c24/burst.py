from lib import *
import json
trial = [1434, 1482, 1526, 1589, 1613, 1640, 1679, 1700, 1740, 1766, 1790, 1814, 1838, 1860]
def lay(get, frames, lev):
    n = (frames[-1] - frames[0]) * 800 + SR * 2; b = np.zeros(n)
    for k, f in enumerate(frames):
        x = get(k) * 10 ** (lev[k % len(lev)] / 20); i = (f - frames[0]) * 800; b[i:i + len(x)] += x
    return b
def read(tag, b, frames):
    e = env(b, 10.0); pk = []; dip = []
    for k, f in enumerate(frames):
        i = (f - frames[0]) * 800; j = (frames[k + 1] - frames[0]) * 800 if k + 1 < len(frames) else i + 800 * 20
        pk.append(e[i:min(i + 2400, len(e))].max()); dip.append(e[i:j].min())
    d = [round(db(pk[k + 1]) - db(dip[k]), 1) for k in range(len(frames) - 1)]
    lo = lp(hp(b, 50, 4), 110, 6)
    print('%-34s sum peak %.3f | each shot stands over the dip before it by dB: %s | least %.1f | 50-110 Hz level %.1f dBFS' % (tag, np.abs(b).max(), d, min(d), db(rms(lo[:(frames[-1] - frames[0]) * 800 + SR]))))
    return b
lev = [0, -2, -1, -3]
out = {}
for d in 'ABC':
    tk = [sf.read('turret/turret-cannon.%s.%d.wav' % (d, k + 1))[0] for k in range(3)]
    b = read('draft %s, trial frames, 3 takes' % d, lay(lambda k: tk[k % 3], trial, lev), trial); save('turret/burst-trial-%s.wav' % d, b * min(1, 0.89 / np.abs(b).max()))
    read('draft %s, 8 frames apart x6' % d, lay(lambda k: tk[k % 3], [0, 8, 16, 24, 32, 40], lev), [0, 8, 16, 24, 32, 40])
now = load('turret-cannon')
read('now, trial frames, one take', lay(lambda k: now, trial, [0]), trial)
read('now, 8 frames apart x6', lay(lambda k: now, [0, 8, 16, 24, 32, 40], [0]), [0, 8, 16, 24, 32, 40])

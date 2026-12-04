import json
from lib import *
def onset(x, pre=12):
    e = np.abs(x); i = int(np.argmax(e >= e.max() * 0.05)); return x[max(0, i - pre):]
def cut(name, ms, outMs, f=None):
    x = onset(load(name)); x = x[:int(SR * ms / 1000)].copy()
    if f: x = f(x)
    return topeak(fade(x, 0.3, outMs), 0.316)
def mixof(parts):
    n = max(len(p) for p, _ in parts); b = np.zeros(n)
    for p, g in parts: b[:len(p)] += p * 10 ** (g / 20)
    return topeak(b, 0.316)
K = {
 'touch-wall.1': lambda: cut('ball-drop', 75, 40, lambda x: lp(x, 2500)),
 'touch-wall.2': lambda: cut('pin-target', 70, 40, lambda x: lp(x, 2000)),
 'touch-post.1': lambda: cut('slab-drop.2', 90, 40),
 'touch-post.2': lambda: cut('drop-target.1', 70, 40, lambda x: lp(x, 2500)),
 'touch-guide.1': lambda: cut('flipper-save', 60, 30, lambda x: hp(x, 1500)),
 'touch-guide.2': lambda: cut('reel-stop', 45, 30),
 'touch-bat.1': lambda: mixof([(cut('key-tap', 62, 30), 0), (cut('skip', 60, 30), -4)]),
 'touch-bat.2': lambda: cut('pin-kick', 70, 40, lambda x: lp(x, 1200)),
 'touch-building.1': lambda: cut('drop-target.2', 85, 45),
 'touch-building.2': lambda: cut('row-open', 80, 45),
 'touch-steel.1': lambda: cut('flipper.2', 45, 25, lambda x: hp(x, 2000)),
 'touch-steel.2': lambda: cut('bumper.4', 45, 25, lambda x: hp(x, 2000)),
 'touch-steel.3': lambda: cut('flipper.3', 40, 25, lambda x: hp(x, 2500)),
 'touch-clear.1': lambda: mixof([(cut('ball-open', 35, 20), 0), (cut('flipper.2', 35, 20, lambda x: hp(x, 2000)), -8)]),
 'touch-clear.2': lambda: mixof([(cut('ball-open', 35, 20), 0), (cut('bumper.4', 35, 20, lambda x: hp(x, 2000)), -8)]),
 'touch-door.1': lambda: cut('doors-slam', 110, 60),
}
out = {}
for n, f in K.items():
    y = f(); save('pin/snd/%s.wav' % n, y); p = profile(y); out[n] = p; print(line(n, p))
json.dump(out, open('pin/snd/profile.json', 'w'), indent=1)

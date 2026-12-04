import sys, json, os, math
sys.path.insert(0, '/tmp/fl')
from axis import axis
d = sys.argv[1]; out = {}
frames = sorted(int(n[1:-4]) for n in os.listdir(d) if n.startswith('f') and n.endswith('.png'))
c = (302.0, 355.0); prev = None
for f in frames:
    if prev is not None and f - prev > 1: c = c if abs(c[0] - 302) < 30 else c
    box = (int(c[0] - 46), int(c[1] - 46), int(c[0] + 46), int(c[1] + 46))
    a = axis('%s/f%06d.png' % (d, f), box)
    if a is None:
        out[f] = None
    else:
        out[f] = {'deg': round(a[0], 2), 'x': round(a[1], 1), 'y': round(a[2], 1), 'n': a[3]}
        c = (a[1], a[2])
    prev = f
json.dump(out, open(sys.argv[2], 'w'), indent=0)
last = None
for f in frames:
    o = out[f]
    if o is None: print(f, 'none'); continue
    step = '' if last is None or last[0] != f - 1 else ' step %+.1f' % (o['deg'] - last[1])
    print(f, '%6.1f deg at %.1f,%.1f n=%d%s' % (o['deg'], o['x'], o['y'], o['n'], step))
    last = (f, o['deg'])

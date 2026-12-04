import json, sys, math
def gaps(path):
    t = json.load(open(path)); fps = t['fps']
    def at(legs, n):
        tt = n / fps; c = None
        for q in legs:
            if q['t'] <= tt + 1e-9: c = q
        u = tt - c['t']; a = c.get('acc', [0, 0])
        return [c['p'][i] + c['v'][i] * u + 0.5 * a[i] * u * u for i in (0, 1)]
    him = [q for q in t['legs'] if q.get('k') == 'free']
    st = t['steel'][0]['legs']
    out = []
    for n in (506, 507, 508, 509, 510, 511, 512):
        a = at(him, n); b = at(st, n)
        out.append('%d: %.3f' % (n, math.hypot(a[0] - b[0], a[1] - b[1]) - 1))
    return ' | '.join(out)
for p in sys.argv[1:]: print(p, 'rim gap in balls on', gaps(p))

import json, math
d = json.load(open('/tmp/k1/probe.json'))
cuts = [int(x) for x in open('/tmp/k1/cutlist.txt').read().split()]
def j(a, b):
    if a is None and b is None: return (0.0, 0.0, 0.0)
    if (a is None) != (b is None): return (999.0, 999.0, 999.0)
    da = [a[3+i]-a[i] for i in range(3)]; db = [b[3+i]-b[i] for i in range(3)]
    na = math.hypot(*da); nb = math.hypot(*db)
    deg = math.degrees(math.acos(max(-1, min(1, sum(x*y for x, y in zip(da, db))/(na*nb)))))
    return (deg, 100*math.hypot(*[a[i]-b[i] for i in range(3)])/min(na, nb), abs(a[6]-b[6]))
def drawn(f):
    r = [e for e in d[str(f)] if e[0] is not None and e[1] == 0 and e[0] - f > 1e-6]
    assert len(r) == 2 and abs(r[0][0]-f-0.5/48) < 1e-3 and abs(r[1][0]-f-12.5/48) < 1e-3, (f, r)
    return r[0][3], r[1][3]
bad = []; worst = (0, 0, None)
for c in cuts:
    line = []
    for f in (c-1, c, c+1):
        a, b = drawn(f)
        w = j(a, b)
        line.append(w)
        if w[0] > worst[0]: worst = (w[0], w[1], f)
        if w[0] > 2 or w[1] > 6 or w[2] > 1: bad.append((c, f, w))
    cut = j(drawn(c-1)[1], drawn(c)[0])
    kind = 'lens to page view' if drawn(c)[0] is None else 'page view to lens' if drawn(c-1)[1] is None else f'aim turns {cut[0]:.0f} deg, eye moves {cut[1]:.0f} %'
    print(c, '| the cut between the last step of', c-1, 'and the first of', c, ':', kind, '| inside each frame, first 12 against last 12 steps:', ' ; '.join(f'{w[0]:.2f} deg {w[1]:.2f} %' for w in line))
print('frames with two views among their 24 steps:', bad if bad else 'none')
print('largest move inside one frame: %.2f deg, %.2f %% of the eye distance, frame %s' % worst)
print('pre-pose differs from the drawn steps on:', [k for k in d if '-' not in k and len({json.dumps(e[3]) for e in d[k]}) and j(d[k][0][3], d[k][1][3])[0] > 2 or j(d[k][0][3], d[k][1][3])[1] > 6 if '-' not in k])

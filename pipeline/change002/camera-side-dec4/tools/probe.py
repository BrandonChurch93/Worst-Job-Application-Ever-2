import json, math, sys
d = json.load(open(sys.argv[1]))
cuts = [int(x) for x in open('/tmp/k1/cutlist.txt').read().split()]
def jump(a, b):
    if a is None and b is None: return False, ''
    if (a is None) != (b is None): return True, 'page view to lens' if a is None else 'lens to page view'
    da = [a[3+i]-a[i] for i in range(3)]; db = [b[3+i]-b[i] for i in range(3)]
    na = math.hypot(*da); nb = math.hypot(*db)
    cos = sum(x*y for x, y in zip(da, db))/(na*nb)
    deg = math.degrees(math.acos(max(-1, min(1, cos))))
    move = math.hypot(*[a[i]-b[i] for i in range(3)])/min(na, nb)
    return (deg > 2 or move > 0.06 or abs(a[6]-b[6]) > 1), f'{deg:.1f} deg, {move*100:.0f} %'
def views(rows):
    rows = [r for r in rows if r[0] is not None and r[1] == 0]
    seen = {}
    for r in rows: seen[round(r[0], 5)] = r
    rows = [seen[k] for k in sorted(seen)]
    groups = [[rows[0]]] if rows else []
    for p, q in zip(rows, rows[1:]):
        j, _ = jump(p[3], q[3])
        if j: groups.append([q])
        else: groups[-1].append(q)
    return rows, groups
for k in sorted(d, key=lambda s: (int(s.split('-')[0]), s)):
    rows, groups = views(d[k])
    f = int(k.split('-')[0])
    frac = [round(r[0]-f, 4) for r in rows]
    tag = 'CUT FRAME' if f in cuts else ''
    print(k, tag, 'samples', len(rows), 'film place', (min(frac), max(frac)) if frac else None, 'steps', sorted({r[2] for r in rows}), 'views in this frame', len(groups), [len(g) for g in groups], 'MIXED' if len(groups) > 1 else '', 'page view' if rows and rows[0][3] is None else '')

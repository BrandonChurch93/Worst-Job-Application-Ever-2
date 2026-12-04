import sys, json
sys.path.insert(0, 'out/ps')
import solve as S
def solve(extra, a, s, want=509.99, on=531.5):
    f = S.ev(dict(extra, steelAim=a, steelSpeed=s))
    if f is None: return 'start fails'
    for it in range(14):
        r = (f['on'] - on, f['ts'] - want)
        if abs(r[0]) < 0.02 and abs(r[1]) < 0.003: return a, s, f
        fa = S.ev(dict(extra, steelAim=a + 0.03, steelSpeed=s)); fs = S.ev(dict(extra, steelAim=a, steelSpeed=s + 0.03))
        if fa is None or fs is None: return 'probe fails at %.3f %.3f ang %.3f ts %.3f on %.3f c2 %.3f' % (a, s, f['ang'], f['ts'], f['on'], f['c2'])
        J = [[(fa['on'] - f['on']) / 0.03, (fs['on'] - f['on']) / 0.03], [(fa['ts'] - f['ts']) / 0.03, (fs['ts'] - f['ts']) / 0.03]]
        det = J[0][0] * J[1][1] - J[0][1] * J[1][0]
        da = (-r[0] * J[1][1] + r[1] * J[0][1]) / det; ds = (-J[0][0] * r[1] + J[1][0] * r[0]) / det
        k = 1.0; g = None
        while k > 0.02:
            g = S.ev(dict(extra, steelAim=a + k * da, steelSpeed=s + k * ds))
            if g is not None: break
            k /= 2
        if g is None: return 'step fails at %.3f %.3f ang %.3f ts %.3f on %.3f c2 %.3f' % (a, s, f['ang'], f['ts'], f['on'], f['c2'])
        a += k * da; s += k * ds; f = g
    return 'not met: %.3f %.3f ang %.3f ts %.3f on %.3f' % (a, s, f['ang'], f['ts'], f['on'])
for extra in json.loads(sys.argv[1]):
    r = solve(extra, 12.9, 17.06)
    if isinstance(r, str): print(extra, r, flush=True); continue
    a, s, f = r
    print(extra, 'aim %.3f speed %.3f' % (a, s), 'angle %.3f steelHit %.3f kickBack %.3f flipperOn %.3f click2 %.3f steelHome %.3f signHit %.3f' % (f['ang'], f['ts'], f['kb'], f['on'], f['c2'], f['home'], f['sign']), 'moved', len(f['moved']), f['moved'][:4], flush=True)
print('done')

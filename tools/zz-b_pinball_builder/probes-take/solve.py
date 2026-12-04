import sys, json
sys.path.insert(0, 'out/ps')
from trial import run, bn
def ev(over):
    t, log = run(over, 's')
    if t is None: return None
    sg = [l for l in log.split('\n') if l.startswith('SIGNED')][0].split()
    nn = {e['name']: e for e in t['names']}
    moved = [k for k in bn if k not in nn or nn[k]['n'] != bn[k]]
    return {'ang': float(sg[1]), 'ts': float(sg[2]), 'moved': moved, 'kb': nn['kickBack']['t'] * 60, 'on': nn['flipperOn']['t'] * 60, 'c2': nn['click2']['t'] * 60, 'home': nn['steelHome']['t'] * 60, 'sign': nn['signHit']['t'] * 60, 'b2': nn['bank.2']['t'] * 60}
def solve(extra, a=11.5, s=18.0, want=509.99):
    for it in range(8):
        f = ev(dict(extra, steelAim=a, steelSpeed=s))
        if f is None: return None
        r = (f['ang'], f['ts'] - want)
        if abs(r[0]) < 0.02 and abs(r[1]) < 0.003: break
        fa = ev(dict(extra, steelAim=a + 0.05, steelSpeed=s)); fs = ev(dict(extra, steelAim=a, steelSpeed=s + 0.05))
        if fa is None or fs is None: return None
        J = [[(fa['ang'] - f['ang']) / 0.05, (fs['ang'] - f['ang']) / 0.05], [(fa['ts'] - f['ts']) / 0.05, (fs['ts'] - f['ts']) / 0.05]]
        det = J[0][0] * J[1][1] - J[0][1] * J[1][0]
        da = (-r[0] * J[1][1] + r[1] * J[0][1]) / det; ds = (-J[0][0] * r[1] + J[1][0] * r[0]) / det
        a += max(-1.5, min(1.5, da)); s += max(-1.5, min(1.5, ds))
    return a, s, f
if __name__ == '__main__':
    for extra in json.loads(sys.argv[1]):
        r = solve(extra)
        if r is None: print(extra, 'no way'); continue
        a, s, f = r
        print(extra, 'aim %.3f speed %.3f' % (a, s), 'angle %.3f steelHit %.3f kickBack %.3f flipperOn %.3f click2 %.3f steelHome %.3f signHit %.3f' % (f['ang'], f['ts'], f['kb'], f['on'], f['c2'], f['home'], f['sign']), 'moved', len(f['moved']), f['moved'][:4])

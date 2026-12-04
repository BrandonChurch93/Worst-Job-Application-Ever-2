import sys, json, itertools
sys.path.insert(0, 'out/ps')
from trial import run, bn
from concurrent.futures import ThreadPoolExecutor
def one(a):
    i, over = a
    t, log = run(over, 'g%d' % (i % 6))
    return over, t, log
def grid(overs, show_all=False):
    out = []
    with ThreadPoolExecutor(1) as ex:
        for over, t, log in ex.map(one, list(enumerate(overs))):
            if t is None:
                err = [l for l in log if 'Error' in l]
                if show_all: print(over, 'FAILS', (err[:1] or log[:1])[0][-70:])
                continue
            nn = {e['name']: e for e in t['names']}
            moved = [k for k in bn if k not in nn or nn[k]['n'] != bn[k]]
            f = lambda k: nn[k]['t'] * 60
            gl = [l for l in log.split('\n') if l.startswith('GLANCE')]
            aft = gl[0].split(' after ')[1].split(' ')[0] if gl else '?'
            bef = gl[0].split(' before ')[1].split(' ')[0] if gl else '?'
            if show_all or not moved: print(over, 'kickBack %.3f steelHit %.3f steelHome %.3f flipperOn %.3f click2 %.3f' % (f('kickBack'), f('steelHit'), f('steelHome'), f('flipperOn'), f('click2')), 'of 10', bef, aft, 'moved', len(moved), moved[:3])
            out.append((over, t))
    return out
if __name__ == '__main__':
    spec = json.loads(sys.argv[1])
    keys = list(spec)
    grid([dict(zip(keys, v)) for v in itertools.product(*[spec[k] for k in keys])], len(sys.argv) > 2)

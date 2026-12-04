import json, subprocess, os, sys
base = json.load(open('src/scenes/pinball/take.json'))
bn = {e['name']: e['n'] for e in base['names']}
def run(over, tag='x'):
    env = dict(os.environ, TRIAL=json.dumps(over), TRIAL_OUT='out/ps/trial-%s.json' % tag)
    r = subprocess.run(['node', 'pipeline/change002/_trial.mjs'], env=env, capture_output=True, text=True)
    if r.returncode != 0:
        return None, (r.stderr.strip().split('\n')[0:6])
    t = json.load(open('out/ps/trial-%s.json' % tag))
    return t, r.stdout
def say(over, tag='x'):
    t, log = run(over, tag)
    if t is None:
        err = [l for l in log if 'Error' in l]
        print(over, 'FAILS', err[:1] or log[:2]); return None
    nn = {e['name']: e for e in t['names']}
    moved = [(k, bn[k], nn[k]['n']) for k in bn if k in nn and nn[k]['n'] != bn[k]] + [(k, bn[k], None) for k in bn if k not in nn]
    f = lambda k: '%.3f' % (nn[k]['t'] * 60)
    gl = [l for l in log.split('\n') if l.startswith('GLANCE')]
    aft = gl[0].split(' after ')[1].split(' ')[0] if gl else '?'
    print(over, 'len', t['length'], 'kickBack', f('kickBack'), 'steelHit', f('steelHit'), 'steelHome', f('steelHome'), 'flipperOn', f('flipperOn'), 'click2', f('click2'), 'after of 10', aft, 'moved', moved)
    return t
if __name__ == '__main__':
    for s in [18, 17.6, 17.2, 16.9, 16.8, 16.7, 16.6, 16.4]:
        say({'steelSpeed': s})

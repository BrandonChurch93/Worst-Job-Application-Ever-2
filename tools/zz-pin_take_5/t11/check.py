# scratch: reads out/t11/take.json (the way back laid) against out/t11/base.json (the take as it stands): the frame list, what is added, and
# whether everything after the second strike on the door comes out the same, moved by one whole even count
import json
d = '/home/user/workspace/film/out/t11/'
a = json.load(open(d + 'base.json'))
b = json.load(open(d + 'take.json'))
na = {x['name']: x for x in a['names']}
nb = {x['name']: x for x in b['names']}
n1 = nb['doorStrike']['n']; n2 = nb['doorStrike.2']['n']
add = n2 - na['doorStrike']['n']
dt = nb['doorStrike.2']['t'] - na['doorStrike']['t']
print('doorStrike', n1, 'as now', na['doorStrike']['n'], '| doorStrike.2', n2, '| frames added', add, 'even' if add % 2 == 0 else 'ODD', '| length', a['length'], '->', b['length'])
print('THE LIST:', ' '.join(f"{x['name']} {x['n']}{'' if x['kind'] != 'cue' else ' (cue)'}" for x in b['names'] if n1 <= x['n'] <= n2 and x['kind'] != 'cut'))
print('leaps:', json.dumps(b.get('leaps')))
bad = []
for x in a['names']:
    y = nb.get(x['name'])
    if y is None: bad.append((x['name'], 'gone')); continue
    if x['n'] < na['doorStrike']['n'] or x['name'] == 'doorStrike':
        if y['n'] != x['n'] or abs(y['t'] - x['t']) > 2e-6: bad.append((x['name'], x['n'], y['n']))
    else:
        if y['n'] != x['n'] + add or abs(y['t'] - x['t'] - dt) > 3e-6: bad.append((x['name'], x['n'], y['n'], round(y['t'] - x['t'] - dt, 7)))
print('names before the door unchanged and after it moved by', add, ': faults', bad[:12], len(bad))
new = [x['name'] for x in b['names'] if x['name'] not in na]
print('new names:', ' '.join(new))
blows = [x for x in b['names'] if x['kind'] == 'blow' and n1 <= x['n'] <= n2]
print('blows on odd frames:', [x['name'] for x in blows if x['n'] % 2], '| cuts:', [(x['name'], x['n'], 'even' if x['n'] % 2 == 0 else 'ODD', 'frames after the blow before it', x['n'] - max(y['n'] for y in blows if y['n'] <= x['n'])) for x in b.get('leaps', [])])
print('stands:', [(c['n'], d['n'] - c['n']) for c, d in zip(b['clock'], b['clock'][1:]) if c['r1'] == 0 and d['n'] > c['n'] and n1 <= c['n'] <= n2], '| slowest clock outside a stand:', min(c['r1'] for c in b['clock'] if c['r1'] > 0 and n1 <= c['n'] <= n2))
# legs after: the same, moved by dt
la = [l for l in a['legs'] if l['t'] >= na['doorStrike']['t'] - 1e-9]
lb = [l for l in b['legs'] if l['t'] >= nb['doorStrike.2']['t'] - 1e-9]
def strip(l, off):
    s = json.dumps(l, sort_keys=True)
    return s
diff = 0
if len(la) != len(lb): print('legs after: counts differ', len(la), len(lb))
else:
    for p, q in zip(la, lb):
        if abs(q['t'] - p['t'] - dt) > 3e-6 or p['k'] != q['k'] or p.get('st') != q.get('st') or p.get('p') != q.get('p') or p.get('v') != q.get('v'): diff += 1
    print('legs after the door:', len(la), 'differing in kind, place, speed or moved time:', diff, [(round(p['t'],4), p['k'], p.get('st'), round(q['t']-p['t']-dt,7), p.get('p')==q.get('p'), p.get('v')==q.get('v')) for p, q in zip(la, lb) if abs(q['t'] - p['t'] - dt) > 3e-6 or p['k'] != q['k'] or p.get('st') != q.get('st') or p.get('p') != q.get('p') or p.get('v') != q.get('v')][:3])
ca = [c for c in a['clock'] if c['n'] >= na['doorStrike']['n']]
cb = [c for c in b['clock'] if c['n'] >= n2]
print('clock after: entries', len(ca), len(cb), 'same when moved:', all(x['n'] + add == y['n'] and abs(y['t'] - x['t'] - dt) < 3e-6 and abs(x['r0'] - y['r0']) < 1e-6 and abs(x['r1']-y['r1']) < 1e-6 and x['len'] == y['len'] for x, y in zip(ca[1:], cb[1:])) and len(ca) == len(cb))
print('clock after, first differing:', [(x, y) for x, y in zip(ca, cb) if not (x['n'] + add == y['n'] and abs(y['t'] - x['t'] - dt) < 3e-6 and abs(x['r0'] - y['r0']) < 1e-6 and abs(x['r1']-y['r1']) < 1e-6 and x['len'] == y['len'])][:2])
print('clock in the detour:', [(c['n'], round(c['r0'], 3), round(c['r1'], 3), c['len']) for c in b['clock'] if n1 <= c['n'] <= n2])
print('tracks: door pieces', len(a['tracks']['door']), '->', len(b['tracks']['door']), 'plunger', len(a['tracks']['plunger']), '->', len(b['tracks']['plunger']))

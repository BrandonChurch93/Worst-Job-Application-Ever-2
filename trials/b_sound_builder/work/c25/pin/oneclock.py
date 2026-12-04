import json, shutil, hashlib
d = json.load(open('take5/pinball-take.json')); now = json.load(open('take-now-e218ee79.json')); own = d['frames']; LAID = ['s02', 's03', 's04', 's05']
ends = [own[i] for i in LAID] + [own['out']]; assert own['officeLand'] == own['s02']; stale = [ends[i + 1] - ends[i] == now['old'][k] for i, k in enumerate(LAID)]
fr = {k: f for k, f in own.items() if f < ends[0]}; start = ends[0]
for i, k in enumerate(LAID):
    a, b, sp = ends[i], ends[i + 1], now['spans'][k]; mine = [(n, f) for n, f in own.items() if a <= f < b]
    if stale[i]:
        for n, f in mine: fr[n] = start + min(f - a, sp['length'] - 1)
        for n, f in sp['frames'].items(): fr[n] = start + f
        start += sp['length']
    else:
        for n, f in mine: fr[n] = start + (f - a)
        start += b - a
for n, f in own.items():
    if f >= own['out']: fr[n] = start
d['frames'] = dict(sorted(fr.items(), key=lambda q: (q[1], q[0])))
for e in d['names']:
    if e['name'] in fr: e['n'] = fr[e['name']]
d['about'] = 'THE ONE CLOCK, worked out by the sound helper as src/scenes/pinball/clock.ts of wip/scene-pinball e218ee79 does it (laidOver), over the take of head b5234ebc. Spans stale (TARGETS, not lawful): ' + ', '.join(k for i, k in enumerate(LAID) if stale[i])
json.dump(d, open('clock1/pinball-take.json', 'w'), indent=1); shutil.copy('take5/pinball-take-frames.csv', 'clock1/pinball-take-frames.csv')
print('stale', dict(zip(LAID, stale))); print({k: fr[k] for k in ('s01', 's02', 's03', 's04', 's05', 'out')}); print(sorted((f, n) for n, f in fr.items() if f >= 472)); print(sorted(set(own) - set(fr)), sorted(set(fr) - set(own)))

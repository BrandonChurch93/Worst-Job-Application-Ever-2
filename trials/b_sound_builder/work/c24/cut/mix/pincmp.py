import json, sys, collections
A, B, LA, LB = sys.argv[1:5]
U0, U1 = 3180, 6320
JA = json.load(open('one-%s.json' % A)); JB = json.load(open('one-%s.json' % B)); La = json.load(open(LA)); Lb = json.load(open(LB))
cue = lambda J: [p for p in J['placed'] if p['kind'] == 'cue' and U0 <= p['frame'] <= U1]
pa, pb = cue(JA), cue(JB)
print('cues laid in the pinball unit (frames %d to %d): off %d, on %d' % (U0, U1, len(pa), len(pb)))
ca = collections.Counter(p['cue'] for p in pa); cb = collections.Counter(p['cue'] for p in pb)
print('count by cue differs:', {k: (ca[k], cb[k]) for k in sorted(set(ca) | set(cb)) if ca[k] != cb[k]} or 'no cue')
sa = collections.defaultdict(list); sb = collections.defaultdict(list)
for p in pa: sa[p['cue']].append(p)
for p in pb: sb[p['cue']].append(p)
moved = collections.defaultdict(collections.Counter); takes = 0; rows = []
for k in sorted(sa):
    for x, y in zip(sa[k], sb.get(k, [])):
        d = y['frame'] - x['frame']
        if d: moved[k][d] += 1; rows.append((x['frame'], y['frame'], k, x['id'], y['id']))
        if x['id'] != y['id'] or x['cents'] != y['cents']: takes += 1
print('moved, by cue: frames later x count:', {k: dict(v) for k, v in moved.items()} or 'none', '| total moved', sum(sum(v.values()) for v in moved.values()))
print('first and last moved cue (off frame, on frame, cue):', rows and (min(rows)[:3], max(rows)[:3]))
print('cues whose take or pitch offset differs, matched in order:', takes)
dup = lambda P: [(k, f) for (k, f), n in collections.Counter((p['cue'], p['frame']) for p in P).items() if n > 1]
print('same cue twice on one frame among the laid: off', dup(pa), 'on', dup(pb))
def unit(L): return [e for e in L['events'] if U0 <= e['frame'] <= U1 and e['name'] != 'step']
ea, eb = unit(La), unit(Lb)
con = lambda E: [e for e in E if e['name'].startswith(('hit:', 'strike:'))]
print('events of the list in the unit: off %d, on %d | contact events (hit: and strike:): off %d, on %d' % (len(ea), len(eb), len(con(ea)), len(con(eb))))
na = collections.Counter(e['name'] for e in ea); nb = collections.Counter(e['name'] for e in eb)
print('event names whose count differs:', {k: (na[k], nb[k]) for k in sorted(set(na) | set(nb)) if na[k] != nb[k]} or 'none')
sh = collections.Counter(); 
qa = collections.defaultdict(list); qb = collections.defaultdict(list)
for e in con(ea): qa[e['name']].append(e['frame'])
for e in con(eb): qb[e['name']].append(e['frame'])
for k in qa:
    for x, y in zip(qa[k], qb.get(k, [])): sh[y - x] += 1
print('contact events, frames later x count:', dict(sorted(sh.items())))
sf_ = lambda E: sum(n - 1 for n in collections.Counter((e['name'], e['frame']) for e in con(E)).values() if n > 1)
print('contact events that share name and frame with another: off %d, on %d' % (sf_(ea), sf_(eb)))
mix = lambda P: [(p['cue'], p['frame']) for p in P]
gap = lambda P: min((b['frame'] - a['frame'], a['cue'], a['frame']) for k in set(p['cue'] for p in P) for a, b in zip([p for p in P if p['cue'] == k], [p for p in P if p['cue'] == k][1:])) if len(P) > 1 else None
print('smallest gap between two plays of one cue: off', gap(pa), 'on', gap(pb))
out = lambda J: [(p['cue'], p['id'], p['frame'], p['sample']) for p in J['placed'] if p['kind'] in ('cue', 'line') and not U0 <= p['frame'] <= U1]
print('everything laid outside the pinball unit equal:', out(JA) == out(JB), '| lines equal:', [(p['id'], p['sample']) for p in JA['placed'] if p['kind'] == 'line'] == [(p['id'], p['sample']) for p in JB['placed'] if p['kind'] == 'line'])
print('master gain dB off %s on %s | hushed %s %s | missing cues %s %s' % (JA['gainDb'], JB['gainDb'], JA['hushed'], JB['hushed'], JA['missingCues'], JB['missingCues']))

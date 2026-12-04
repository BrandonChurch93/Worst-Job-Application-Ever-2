import csv, collections, json, sys
name = sys.argv[1]
rows = [r for r in csv.DictReader(l for l in open('pin/pinball-contacts-cb4be3a6.csv') if not l.startswith('#'))]
hits = [r for r in rows if r['type'] == 'hit']
j = json.load(open('pin/mix/film-%s.json' % name))
placed = [p for p in j['placed'] if p['kind'] == 'cue' and 4750 <= p['frame'] <= 7285]
silent = collections.defaultdict(list)
for s in j['touchSilent']: silent[s['frame']].append(s)
TK = {'another ball': None, 'wall': 'wall', 'building': 'building', 'bat': 'bat', 'bat (shot)': 'bat', 'rail (guide)': 'guide', 'post': 'post', 'sling': 'post', 'bumper': 'bumper', 'lift door (shut)': 'door'}
OLD = {'bumper': 'pin-bumper', 'coins': 'coins', 'sling': 'sling', 'flasher': 'flasher', 'drop-target': 'pin-target'}
out = collections.OrderedDict(); left = []
for r in hits:
    f = int(r['film_frame']); k = r['kind']
    if k == 'another ball': k = 'ball on ball: clear with steel' if 'clear' in r['ball'] else 'ball on ball: steel with steel'
    tk = TK.get(r['kind']) or ('clear' if 'clear' in r['ball'] else 'steel')
    want = {'touch-' + tk}
    if r['sound_today'] != 'none': want = {OLD[w.strip()] for w in r['sound_today'].split('+')}
    if r['kind'] in ('sling', 'bumper'): want |= {'sling', 'flasher', 'pin-bumper', 'coins', 'touch-post', 'touch-bumper'}
    near = [p for p in placed if abs(p['frame'] - f) <= 1]
    own = [p for p in near if p['cue'] in want]
    o = out.setdefault(k, dict(hits=0, own=0, anySound=0, none=0, hadCue=0)); o['hits'] += 1; o['hadCue'] += r['sound_today'] != 'none'
    if own: o['own'] += 1
    elif near: o['anySound'] += 1
    else: o['none'] += 1
    if not own:
        why = [s['why'] for s in silent.get(f, []) if s['kind'] == tk]
        if not why: why = ['the page sends no event for it'] if r['sound_today'] == 'none' else ['its cue of today is not laid within one frame']
        left.append((int(r['row']), f, r['ball'], k, r['name'], r['speed_normal'], why[0], sorted({p['cue'] for p in near})))
print('MEASURE %s: contacts of the list against sounds laid within one frame. touch sounds laid %d, touch events left silent by the rule %d' % (name, sum(1 for p in placed if p['cue'].startswith('touch-')), len(j['touchSilent'])))
print('%-34s %5s %10s %22s %24s %14s' % ('kind', 'hits', 'cue today', 'own sound in 1 frame', 'only another sound there', 'no sound at all'))
tot = collections.Counter()
for k, o in sorted(out.items(), key=lambda kv: -kv[1]['hits']):
    print('%-34s %5d %10d %22d %24d %14d' % (k, o['hits'], o['hadCue'], o['own'], o['anySound'], o['none'])); tot.update(o)
print('%-34s %5d %10d %22d %24d %14d' % ('ALL', tot['hits'], tot['hadCue'], tot['own'], tot['anySound'], tot['none']))
print('LEFT WITHOUT A SOUND OF THEIR OWN (%d): row, film frame, ball, kind, thing, speed into it, why, what else starts within one frame' % len(left))
for x in left: print('  ', x)

# python3 camera-pose-digest.py <dump.json> : the calls made at the file frame on screen, by caller. frame = file frame on screen; at = the second argument; seen = the time the lens was reckoned at; own = the own frame made of it.
import json, re, sys, collections
d = json.load(open(sys.argv[1]))
held = d[-1]['frame']
rows = [r for r in d if r['frame'] == held and held - 1 < r['at'] < held + 1]
print(f'file frame on screen {held}; {len(d)} calls in the dump, {len(rows)} at the frame on screen')
g = collections.OrderedDict()
for r in rows:
    g.setdefault(re.sub(r'\S*/bundle/main-[A-Za-z0-9_-]+\.js:', '', str(r['who'])), []).append(r)
for c, rs in g.items():
    seen = []
    for r in rs:
        t = (round(r['at'], 3), None if r.get('seen') is None else round(r['seen'], 3), None if r['own'] is None else round(r['own'], 3), r['row'], None if r['fighter'] is None else tuple(round(v, 1) for v in r['fighter']), tuple(round(v, 1) for v in r['eye']))
        if t not in seen: seen.append(t)
    print(f'- caller {c} ({len(rs)} calls):')
    for t in seen: print(f'    at {t[0]}, seen {t[1]}, own {t[2]}, row {t[3]}, fighter {t[4]}, eye {t[5]}')

import json, re, sys
src, out, frames, first = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
k = json.load(open(src))
moved = 0
for c in k['captions']:
    if c['first'] >= first:
        c['first'] += frames; c['last'] += frames; moved += 1
for l in k['lines']:
    if l['frame'] >= first: l['frame'] += frames
def later(m):
    a, b = int(m.group(1)), int(m.group(2))
    return f"between(n,{a + frames},{b + frames})" if a >= first else m.group(0)
k['filter'] = re.sub(r"between\(n,(\d+),(\d+)\)", later, k['filter'])
json.dump(k, open(out, 'w'), indent=2)
open(out, 'a').write('\n')
print(f'{moved} captions of {len(k["captions"])} come {frames} frames later, from frame {first} on')

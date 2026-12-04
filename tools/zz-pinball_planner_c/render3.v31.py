import re, sys, json, hashlib, glob
take = json.load(open('/home/user/workspace/pinball/v3in/pinball-take-2.json'))
F = take['frames']; MEAS_END = take['length']   # 288: sequence 1 is measured
bad = set()
def meas(name): return F[name] <= MEAS_END
def sub(m):
    body = m.group(1)
    if '>' in body:
        bare = body.endswith('|n'); body = body[:-2] if bare else body
        a, b = body.split('>')
        for x in (a, b):
            if x not in F: bad.add(x); return '??'
        d = F[b] - F[a]
        if bare: return '%d frames' % d
        return ('%d frames, MEASURED' % d) if (meas(a) and meas(b)) else ('target %d frames, not measured' % d)
    if body not in F: bad.add(body); return '??'
    return ('`%s` (%d)' % (body, F[body])) if meas(body) else ('`%s`' % body)
src = ''.join(open(p).read() for p in sorted(glob.glob('part*.src.md')))
out = re.sub(r'\[\[([^\]]+)\]\]', sub, src)
if bad: print('NAMES NOT IN THE TAKE:', sorted(bad)); sys.exit(1)
dst = '/home/user/workspace/pinball/v3fold/pinball-choreography-1204-v3.1.md'
open(dst, 'w').write(out)
print(dst, len(out.encode()), 'bytes', hashlib.md5(out.encode()).hexdigest(), 'shot heads:', out.count('\n### Shot'))

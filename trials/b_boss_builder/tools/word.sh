cd /tmp/wtTHU && FROM=${FROM:-12061} TO=${TO:-12095} npx vitest run tests/zz-word.test.ts 2>&1 | grep -E "rror|failed" | head -5
python3 - <<'P'
import re,collections
w={};f=collections.defaultdict(dict)
for l in open('/tmp/k2/r296/word.log'):
    m=re.match(r'W (\d+) (\S+) .*pic (-?\d+)\.\.(-?\d+) (-?\d+)\.\.(-?\d+)',l)
    if not m: continue
    own=int(m.group(1)); b=tuple(map(int,m.group(3,4,5,6)))
    if m.group(2)=='cap#2': w[own]=b
    if m.group(2).startswith('fire'): f[own][m.group(2)]=b
bad=[];gap=(1e9,0,'')
for own in sorted(w):
    W=w[own]
    for n,b in f[own].items():
        g=max(W[0]-b[1],b[0]-W[1],W[2]-b[3],b[2]-W[3])
        gap=min(gap,(g,own,n))
        if g<=0: bad.append((own,n,b))
o=sorted(w)
print('word box first',w[o[0]],'last',w[o[-1]]); print('fires in the word box: %d frames-fires of %d'%(len(bad),sum(len(v) for v in f.values())),bad[:5]); print('least gap px, own, fire',gap)
P

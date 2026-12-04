import sys
p=sys.argv[1]+'/src/arena/roomlight.ts'
s=open(p).read()
a="shadowTall.value = frame === null ? 0 : roomTall(frame)"
assert s.count(a)==1
s=s.replace(a,"shadowTall.value = (globalThis as { __cone?: string }).__cone === 'tall0' ? 0 : frame === null ? 0 : roomTall(frame)")
open(p,'w').write(s)

# stand, ask b: an ember at the stand tapers to a point at both ends (a leaf, no flat-ended bar); the hold is not undone when a sample's time is told twice. usage: p177m.py TREE (after p177l)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'
s=open(L).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
s=rep(s,"    // At the stand it is a dash: as wide near its ends as in its middle.\n","    // At the stand it is a dash that tapers to a point at both ends: a leaf, no bar.\n")
s=rep(s,"    float d = 1.0 - length(vec2(vUv.x, mix(ey, ey * ey * ey, us)));\n","    float d = 1.0 - length(vec2(vUv.x / mix(1.0, max(0.1, 1.0 - ey * ey), us), mix(ey, ey * ey * ey, us)));\n")
s=rep(s,"""  const d = time - b.held.last
  if (!b.held.drawn""","""  const d = time - b.held.last
  // Told the same time again with nothing drawn since: nothing new.
  if (d === 0 && !b.held.drawn) return
  if (!b.held.drawn""")
open(L,'w').write(s); print('patched',T)

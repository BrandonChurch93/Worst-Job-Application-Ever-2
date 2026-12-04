# Takes the flung drops of sweat out of a tree's shreds.ts: tonight's piece holds none (the Builder's word).
# usage: unsweat.py <tree>
import sys
T=sys.argv[1].rstrip('/')+'/'
p=T+'src/pages/step1/real/shreds.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
rep("arms: Arms | null; flung: THREE.InstancedMesh | null }","arms: Arms | null }")
i=s.index("// A TRIAL of the longer drag: the sweat of the strain"); j=s.index("// A TRIAL of the longer drag: the arms he grows for the tug of war")
s=s[:i]+s[j:]
rep("  const flung = arms ? flungDrops() : null\n  if (flung) group.add(flung)\n","")
rep("{ body, strips, effects, arms, flung } satisfies Twin","{ body, strips, effects, arms } satisfies Twin")
i=s.index("      if (twin.flung) {\n        const cl = Math.cos(laid)"); j=s.index("      }\n",i)+len("      }\n")
assert "sweated(twin.flung" in s[i:j]
s=s[:i]+s[j:]
rep("    if (twin.flung) {\n      twin.flung.geometry.dispose()\n      ;(twin.flung.material as THREE.Material).dispose()\n    }\n","")
assert 'flung' not in s.replace('the flung arm','') and 'FLUNG' not in s and 'sweated' not in s
open(p,'w').write(s); print('unsweat done')

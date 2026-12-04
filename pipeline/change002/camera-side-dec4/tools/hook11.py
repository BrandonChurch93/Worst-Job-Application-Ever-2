import shutil
p='src/boss/film/shots.ts'; shutil.copy(p,'/tmp/k1/shots22.keep.ts'); s=open(p).read()
a="  if (!r || !r.a) return null\n  return shotIn(r, r.a, ownOf(at) ?? at, fighter(at) ?? pointer, boss)\n"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"  const g = Object.values((globalThis as { __lz?: Record<number, Lens> }).__lz ?? {})[0]\n  if (g) { const a0 = rigOf(g, fighter(at) ?? pointer, boss); return leant(rigShot(a0, [0, a0.tall * (g.drop ?? UNDER_BAR)]), 0) }\n"+a)
open(p,'w').write(s)

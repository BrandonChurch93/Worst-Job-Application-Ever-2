p='src/boss/film/shots.ts'; s=open(p).read()
a="  const r = sceneRow(frame)\n  if (!r || !r.a) return null\n  const arrow = fighter(at) ?? pointer\n  const a = rigOf(r.a, arrow, boss)\n"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"  const r = sceneRow(frame)\n  const g = (globalThis as { __lz?: Record<number, Lens> }).__lz?.[frame]\n  if (g) { const a0 = rigOf(g, fighter(at) ?? pointer, boss); return leant(rigShot(a0, [0, a0.tall * (g.drop ?? UNDER_BAR)]), 0) }\n"+a.split('\n',1)[1])
open(p,'w').write(s)

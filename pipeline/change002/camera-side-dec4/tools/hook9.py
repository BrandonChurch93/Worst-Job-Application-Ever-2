p='src/boss/film/shots.ts'; s=open(p).read()
a="  const arrow = fighter(at) ?? pointer\n  const a = rigOf(r.a, arrow, boss)\n  const drop = r.a.drop ?? UNDER_BAR\n"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"  const arrow = fighter(at) ?? pointer\n  const g = (globalThis as { __lz?: Record<number, Lens> }).__lz?.[frame]\n  if (g) { const a0 = rigOf(g, arrow, boss); return leant(rigShot(a0, [0, a0.tall * (g.drop ?? UNDER_BAR)]), 0) }\n"+a.split('\n',1)[1])
open(p,'w').write(s)

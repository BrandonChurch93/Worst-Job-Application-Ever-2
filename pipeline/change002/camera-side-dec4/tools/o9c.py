p='src/boss/film/shots.ts'; s=open(p).read()
k="  const arrow = fighter(at) ?? pointer\n  const a = rigOf(r.a, arrow, boss)\n"
assert s.count(k)==1
s=s.replace(k,"  const arrow = fighter(r.name === 'landed' ? Math.max(at, r.from) : at) ?? pointer\n  const a = rigOf(r.a, arrow, boss)\n")
open(p,'w').write(s)

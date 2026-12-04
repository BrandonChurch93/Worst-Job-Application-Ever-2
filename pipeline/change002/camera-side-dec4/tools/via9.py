import sys
p='src/boss/film/shots.ts'; s=open(p).read()
a="export interface Row { name: string; from: number; until: number; a: Lens | null; b?: Lens; todo?: string }"
assert s.count(a)==1; s=s.replace(a,"export interface Row { name: string; from: number; until: number; a: Lens | null; b?: Lens; c?: Lens; todo?: string }")
a="// A row with no lens is the page seen straight down."
assert s.count(a)==1; s=s.replace(a,a+" `c`: a lens the move bends toward on its way from `a` to `b` without reaching it, so that one move can pass through a third view.")
a="  const m = mixRig(a, rigOf(r.b, arrow, boss), k)\n"
assert s.count(a)==1; s=s.replace(a,"  const b = rigOf(r.b, arrow, boss)\n  const c = r.c ? rigOf(r.c, arrow, boss) : null\n  const m = c ? mixRig(mixRig(a, c, k), mixRig(c, b, k), k) : mixRig(a, b, k)\n")
lines=s.split('\n'); ix=[i for i,l in enumerate(lines) if l.startswith("  row('beaten',")]; assert len(ix)==1
lines[ix[0]]="  { ...row('beaten', CUE.HOLD, CUE.TURN, %s, %s), c: %s },"%(sys.argv[1],sys.argv[2],sys.argv[3])
open(p,'w').write('\n'.join(lines))

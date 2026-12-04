import sys
src=open('/tmp/k1/o674/shots-th.ts').read()
def rep(s,a,b):
    assert s.count(a)==1,(a,s.count(a)); return s.replace(a,b)
name,g8,opens=sys.argv[1],sys.argv[2],sys.argv[3]
s=rep(src,"over?: readonly [number, number]; pull?","over?: readonly [number, number]; then?: Lens; pull?")
s=rep(s,"  G8: [lens('mid', -100, 45, 700, 40, { over: [(0.35 * 77) / 106, (0.69 * 77) / 106] }), lens('boss', -120, 12, 420, 46, { lift: 110 })],","  G8: "+g8+",")
s=rep(s,"const OPENS: Record<string, string> = { H1: '70.2' }","const OPENS: Record<string, string> = { H1: '"+opens+"' }")
s=rep(s,"  const m = mixRig(a, rigOf(r.b, arrow, boss), k)\n","  let m = mixRig(a, rigOf(r.b, arrow, boss), k)\n  for (let th = r.b.then; th; th = th.then) if (th.over) m = mixRig(m, rigOf(th, arrow, boss), smooth(Math.min(1, Math.max(0, (whole - th.over[0]) / (th.over[1] - th.over[0])))))\n")
open(f'/tmp/k1/o674/shots-{name}.ts','w').write(s); print(name,'written')

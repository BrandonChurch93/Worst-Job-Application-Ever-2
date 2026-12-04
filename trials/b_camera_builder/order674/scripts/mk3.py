import sys
src=open('/tmp/k1/o674/shots-th.ts').read()
def rep(s,a,b):
    assert s.count(a)==1,(a,s.count(a)); return s.replace(a,b)
name,g8,opens=sys.argv[1],sys.argv[2],sys.argv[3]
s=rep(src,"over?: readonly [number, number]; pull?","over?: readonly [number, number]; then?: Lens; pull?")
s=rep(s,"  G8: [lens('mid', -100, 45, 700, 40, { over: [(0.35 * 77) / 106, (0.69 * 77) / 106] }), lens('boss', -120, 12, 420, 46, { lift: 110 })],","  G8: "+g8+",")
s=rep(s,"const OPENS: Record<string, string> = { H1: '70.2' }","const OPENS: Record<string, string> = { H1: '"+opens+"' }")
s=rep(s,"  const m = mixRig(a, rigOf(r.b, arrow, boss), k)\n","  let m = mixRig(a, rigOf(r.b, arrow, boss), k)\n  let op = (a0.open ?? 1) + ((r.b.open ?? 1) - (a0.open ?? 1)) * k\n  for (let th = r.b.then; th; th = th.then) if (th.over) { const k2 = smooth(Math.min(1, Math.max(0, (whole - th.over[0]) / (th.over[1] - th.over[0])))); m = mixRig(m, rigOf(th, arrow, boss), k2); op += ((th.open ?? 1) - op) * k2 }\n")
s=rep(s,"  const open = a0.open === undefined && r.b.open === undefined ? {} : { open: (a0.open ?? 1) + ((r.b.open ?? 1) - (a0.open ?? 1)) * k }\n","  const open = { open: op }\n")
s=rep(s,"  for (const id of r.a.out ?? []) (out ??= {})[id] = 1\n","  for (const id of r.a.out ?? []) (out ??= {})[id] = 1\n  if (r.b) { const whole = Math.min(1, Math.max(0, (own - r.from) / (r.until - r.from))); for (let th = r.b.then; th; th = th.then) if (th.over && th.out) { const k2 = smooth(Math.min(1, Math.max(0, (whole - th.over[0]) / (th.over[1] - th.over[0])))); if (k2 > 0) for (const id of th.out) if (k2 > (out?.[id] ?? 0)) (out ??= {})[id] = k2 } }\n")
open(f'/tmp/k1/o674/shots-{name}.ts','w').write(s); print(name,'written')

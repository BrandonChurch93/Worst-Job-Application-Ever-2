import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="    seen.sort((a, c) => a[0] - c[0])\n    for (const [, at] of seen) {\n      const run = framed(lens, at, view, body, n, false, lived)\n"
assert s.count(a)==1
s=s.replace(a,"""    seen.sort((a, c) => a[0] - c[0])
    if (d === 0) { const g = globalThis as { __said4?: number }; if (g.__said4 !== n) { g.__said4 = n; console.log('DBG4 ' + frame + ' n ' + n + ' body ' + body + ' aim ' + aim + ' places ' + seen.length + ' pass ' + seen.filter(([, at]) => framed(lens, at, view, body, n, false, lived)).length + ' noFigure ' + seen.filter(([, at]) => framed(lens, at, view, body, n, false, [])).length + ' noBody ' + seen.filter(([, at]) => framed(lens, at, view, false, n, false, [])).length + ' : ' + seen.map(([, at]) => { const q = lens(at.x, at.y, at.z)!; return q[0].toFixed(3) + '/' + q[1].toFixed(3) + (framed(lens, at, view, body, n, false, lived) ? 'Y' : framed(lens, at, view, body, n, false, []) ? 'f' : framed(lens, at, view, false, n, false, []) ? 'b' : 'n') }).join(' ')) } }
    for (const [, at] of seen) {
      const run = framed(lens, at, view, body, n, false, lived)
""")
a="  if (lens && !blind) {\n"
assert s.count(a)==1
s=s.replace(a,"  if (d === 0) { const g = globalThis as { __said5?: number }; if (g.__said5 !== n) { g.__said5 = n; console.log('DBG5 ' + frame + ' n ' + n + ' lens ' + (lens !== null) + ' blind ' + blind + ' near ' + list[n]!.near) } }\n"+a)
open(p,'w').write(s)

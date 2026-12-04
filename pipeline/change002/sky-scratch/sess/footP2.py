import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="    for (const [, at] of seen) {\n      const run = framed(lens, at, view, body, n, false, lived)\n"
assert s.count(a)==1
dbg="""    { const g = globalThis as { __saidF?: number }; if (n === 10 && g.__saidF !== 1) { g.__saidF = 1
      const out: Record<string, unknown> = { frame, d, seen: seen.length, lived: lived.length }
      for (const z of [-80, -150, -200, -270, -290]) for (const r of b.rings) {
        const ok: number[][] = []; let tried = 0
        for (let i = 0; i < b.round; i++) { const a2 = (i / b.round) * Math.PI * 2, at2 = { x: PAGE.w / 2 + Math.cos(a2) * r, y: PAGE.h / 2 - Math.sin(a2) * r, z }; const q = lens(at2.x, at2.y, z); if (!q || q[0] < 0.5) continue; tried++; if (framed(lens, at2, view, body, n, false, lived)) ok.push([Math.round(q[0] * 960), Math.round(q[1] * 540)]); else if (framed(lens, at2, view, body, n, false, [])) ok.push([-Math.round(q[0] * 960), Math.round(q[1] * 540)]) }
        out[z + '/' + r] = [tried, ...ok.slice(0, 8)]
      }
      console.log('DBG feet ' + JSON.stringify(out)) } }
"""
s=s.replace(a,dbg+a)
open(p,'w').write(s)

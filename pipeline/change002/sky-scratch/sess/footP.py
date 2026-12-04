import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="    const behind = lands && frame !== null && frame >= CUE.STAGE2\n"
assert s.count(a)==1
s=s.replace(a,a+"    if (frame !== null && Math.floor(frame) === 9558) { const L = lensOf(frame, view); const g = globalThis as { __saidF?: number }; if (g.__saidF !== 1) { g.__saidF = 1; console.log('DBG foot ' + JSON.stringify({ n: called.n, x: called.x, y: called.y, z: called.z, high: called.high, lands, eye: L ? L.eye : null, foot: L ? L(called.x, called.y, called.z) : null, ground: L ? L(called.x, called.y, 0) : null, top: L ? L(called.x, called.y, called.high) : null, arrow: [view.arrow.x, view.arrow.y], boss: [view.boss.x, view.boss.y] })) } }\n")
open(p,'w').write(s)

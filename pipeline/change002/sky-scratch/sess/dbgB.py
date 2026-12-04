p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
a="    const called = boltOf(frame, view), hit = flashOf(view)\n"
assert s.count(a)==1
s=s.replace(a,a+"    if (frame !== null && lensOf(frame, view)) { const L = lensOf(frame, view)!; const q = L(called.x, called.y, called.z); const tag = 'DBG bolt ' + Math.floor(frame) + ' n ' + called.n + ' k ' + called.k.toFixed(2) + ' live ' + called.live + ' at ' + [called.x, called.y, called.z].map((v) => Math.round(v)).join(',') + ' px ' + (q ? [q[0] * 1920, q[1] * 1080].map((v) => Math.round(v)).join(',') : 'none') + ' high ' + called.high.toFixed(2) + ' turn ' + called.turn.toFixed(2); const g = globalThis as { __b?: string }; if (g.__b !== tag) { g.__b = tag; console.log(tag) } }\n")
open(p,'w').write(s); print('dbgB applied')

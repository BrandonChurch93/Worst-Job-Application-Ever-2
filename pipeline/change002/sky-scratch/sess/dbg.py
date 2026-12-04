import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
a="    const called = boltOf(frame, view), hit = flashOf(view)\n"
assert s.count(a)==1
s=s.replace(a,a+"    if ((globalThis as { __dbg?: boolean }).__dbg && frame !== null) { const l = lensOf(frame, view); console.warn('DBG ' + frame + ' ' + JSON.stringify(called) + ' eye ' + JSON.stringify(l?.eye) + ' foot ' + JSON.stringify(l ? l(called.x, called.y, called.z) : null) + ' bed ' + JSON.stringify(l ? l(called.x, called.y, -270) : null) + ' top ' + JSON.stringify(l ? l(called.x, called.y, called.high) : null)) }\n")
open(p,'w').write(s); print('dbg applied')

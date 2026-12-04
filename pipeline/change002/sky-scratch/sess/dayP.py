import sys
p=sys.argv[1]+'/src/arena/roomlight.ts'
s=open(p).read()
a="const frameIn = (): number | null => { const f = filmFrameNow(); return f !== null && f >= SCENE.first && f <= SCENE.last ? f : null }"
assert s.count(a)==1
s=s.replace(a,"const frameIn = (): number | null => { if (((globalThis as { __cone?: string }).__cone ?? '') === 'day') return null; const f = filmFrameNow(); return f !== null && f >= SCENE.first && f <= SCENE.last ? f : null }")
open(p,'w').write(s)

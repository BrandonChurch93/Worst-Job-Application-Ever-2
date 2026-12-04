import sys
p=sys.argv[1]+'/src/boss/look1/dread.ts'
s=open(p).read()
a="const own = Math.max(tall, buttonGlow(f, roomLightNow())) * capLit("
assert s.count(a)==1
s=s.replace(a,"const own = ((globalThis as { __cone?: string }).__cone === 'p' ? buttonGlow(f, roomLightNow()) : Math.max(tall, buttonGlow(f, roomLightNow()))) * capLit(")
open(p,'w').write(s)

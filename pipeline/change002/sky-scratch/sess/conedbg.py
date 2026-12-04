import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
a="    cone.visible = shaft > 0.004\n"
assert s.count(a)==1
s=s.replace(a,"    cone.visible = shaft > 0.004 && (globalThis as { __cone?: string }).__cone !== 'off'\n")
open(p,'w').write(s); print('conedbg applied')

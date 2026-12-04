import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
a="    object.visible = true\n"
assert s.count(a)==1
s=s.replace(a,"    object.visible = !(globalThis as { __skyOff?: boolean }).__skyOff\n")
open(p,'w').write(s); print('skyoff applied')

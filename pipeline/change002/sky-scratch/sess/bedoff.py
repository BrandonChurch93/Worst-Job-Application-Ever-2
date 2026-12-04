import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
a="    object.visible = true\n"
assert s.count(a)==1
s=s.replace(a,a+"    bed.visible = !(globalThis as { __bedOff?: boolean }).__bedOff\n")
open(p,'w').write(s); print('bedoff applied')

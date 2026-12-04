import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
a="if (edgeNow.none.includes(o.name.split('.')[0]!)) o.traverse("; assert s.count(a)==1
s=s.replace(a,"if (edgeNow.none.includes(o.name.split('.')[0]!) && !o.name.endsWith('.0')) o.traverse(")
open(p,'w').write(s)

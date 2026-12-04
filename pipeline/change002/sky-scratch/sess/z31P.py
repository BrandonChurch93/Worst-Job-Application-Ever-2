import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
a="  object.name = 'beyond'\n"; assert s.count(a)==1
s=s.replace(a,a+"  ;(globalThis as { __root?: unknown }).__root = object\n"); open(p,'w').write(s)

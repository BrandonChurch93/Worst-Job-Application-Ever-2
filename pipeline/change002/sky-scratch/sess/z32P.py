import sys
p=sys.argv[1]+'/src/arena/index.ts'; s=open(p).read()
a="  root.name = 'arena'\n"; assert s.count(a)==1
s=s.replace(a,a+"  ;(globalThis as { __root?: unknown }).__root = root\n"); open(p,'w').write(s)

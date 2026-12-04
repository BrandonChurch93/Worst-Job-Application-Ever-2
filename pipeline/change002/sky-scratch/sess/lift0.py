import sys
p=sys.argv[1]+'/src/post/look.ts'
s=open(p).read()
a="shadowHeights: { knee: 8, keep: 0.2, from: 6, lift: 4.8 },"
assert s.count(a)==1
open(p,'w').write(s.replace(a,"shadowHeights: { knee: 8, keep: 0.2, from: 6, lift: 0 },"))

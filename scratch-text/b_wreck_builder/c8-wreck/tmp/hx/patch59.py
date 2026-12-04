p='/home/user/workspace/wja-scratch/c8/wreck-wt/src/arena/wounds/stuff.ts'; s=open(p).read()
a="out: [[286, -58, 46, 34], [287, -172, 56, 40]],"
assert s.count(a)==1
s=s.replace(a,"out: [] as readonly (readonly [number, number, number, number])[],")
b="isles: when a pla"
assert s.count(b)==1
i=s.index(b); k=s.rfind("\n",0,i)+1
s=s[:k]+"    // bedLeft: the share of its heat the cut's bed past the button keeps once it has crusted (wCrusted): embers in its cracks, no red on the crust.\n"+s[k:]
open(p,'w').write(s)

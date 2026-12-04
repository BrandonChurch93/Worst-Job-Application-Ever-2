# NEEDS line in the arena helper's file
p='src/arena/index.ts'; s=open(p).read()
a="    filmWounds.pose(view, o.upright?.() ?? 0, light)\n"
assert s.count(a)==1
open(p,'w').write(s.replace(a,"    filmWounds.pose(view, o.upright?.() ?? 0, light, faded)\n"))

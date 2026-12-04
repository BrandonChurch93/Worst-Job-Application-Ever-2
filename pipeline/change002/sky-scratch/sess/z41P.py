import sys
p=sys.argv[1]+'/src/arena/index.ts'; s=open(p).read()
a="    root.visible = t >= 0\n    if (!root.visible) return\n    ground.pose(t)\n"; assert s.count(a)==1
s=s.replace(a,"    root.visible = t >= 0\n    if (!root.visible) {\n      if (beyond) beyond.object.visible = false\n      return\n    }\n    ground.pose(t)\n")
open(p,'w').write(s)

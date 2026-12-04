import sys
p=sys.argv[1]+'/src/arena/index.ts'; s=open(p).read()
a="  pose(view: BossView, dt?: number, light?: Light): void\n  dispose(): void\n"; assert s.count(a)==1
s=s.replace(a,"  pose(view: BossView, dt?: number, light?: Light): void\n  // For a frame on which the arena has no view: the far ground is not drawn, the lava's light on other bodies is put out and the room's own light is put back, so such a frame is the same whatever was drawn before it.\n  rest(): void\n  dispose(): void\n")
a="    object: root,\n    pose,\n"; assert s.count(a)==1
s=s.replace(a,a+"    rest(): void {\n      if (beyond) beyond.object.visible = false\n      if (lava) lava.pose()\n      if (dimmed) roomLightApply()\n      dimmed = false\n    },\n")
a="      if (!view) {\n        o.visible = false\n        return\n"; assert s.count(a)==1
s=s.replace(a,"      if (!view) {\n        o.visible = false\n        arena.rest()\n        return\n")
open(p,'w').write(s)

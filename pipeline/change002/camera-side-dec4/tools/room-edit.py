p='src/boss/finish/camera.ts'; s=open(p).read()
a="  room: { a: { at: palms(108, -35, 75), az: -97, el: 8, tall: 345, fov: 44 }, b: { at: palms(104, -35, 70), az: -97, el: 8, tall: 322, fov: 44 }, fade: ['pane.0', 'pane.1', 'pillar.3', 'shards'] }"
assert s.count(a)==1
s=s.replace(a,"  room: { a: { at: palms(150, -35, 75), az: -97, el: 8, tall: 345, fov: 44 }, b: { at: palms(146, -35, 70), az: -97, el: 8, tall: 322, fov: 44 }, fade: ['pane.0', 'pane.1', 'shards'] }")
open(p,'w').write(s)

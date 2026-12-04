import sys
which=sys.argv[1]
p='/tmp/join2b/src/arena/finish.ts'; s=open('/tmp/finish.ts.keep').read()
a="    after?.pose(burnt && job ? job.s : null, seed, view.last ?? null, upright)\n"
assert s.count(a)==1
cond = "o.renderOrder === 46.2 && o.parent?.name?.startsWith('wounds-slab')" if which=='puffs' else "o.name === 'arena-wisps'"
m = "    if (filmFrameNow() === 10070) { let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (%s) o.visible = false }) }\n" % cond
open(p,'w').write(s.replace(a,a+m))

import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
a="const markOn = new THREE.MeshBasicMaterial({ ...kept, stencilRef: BEYOND.cone.mark,"
assert s.count(a)==1
s=s.replace(a,"const markOn = new THREE.MeshBasicMaterial({ ...kept, colorWrite: true, color: 0xff0000, stencilRef: BEYOND.cone.mark,")
open(p,'w').write(s); print('red applied')

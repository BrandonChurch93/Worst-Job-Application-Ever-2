import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="    plug.visible = bedWhole(frame)\n"
assert s.count(a)==1
s=s.replace(a,a+"    { const w = (globalThis as { __cone?: string }).__cone ?? ''; const off = (o: THREE.Object3D, k: string): void => { if (w === k) o.traverse((q) => q.layers.disableAll()); else o.traverse((q) => q.layers.set(0)) }; off(veil, 'nv'); off(veilOver, 'nv'); off(shadows, 'nsh'); off(plates, 'npl'); off(ash, 'na'); off(embers, 'na') }\n")
open(p,'w').write(s)

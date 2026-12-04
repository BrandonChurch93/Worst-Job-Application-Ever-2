import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="    sill.visible = bedWhole(frame) && (globalThis as { __cone?: string }).__cone !== 'sill0'\n"
assert s.count(a)==1
s=s.replace(a,a+"    { const dbg = (globalThis as { __cone?: string }).__cone ?? ''; sill.position.set(0, dbg === 'sy30' ? 30 : 0, dbg === 'sz2' ? 2 : dbg === 'sy30' ? 0.5 : dbg === 'sz20' ? 20 : 0); sill.renderOrder = dbg === 'top' ? 999 : 0; (sill.material as THREE.Material).depthTest = true; if (dbg === 'cam' && frame !== null) { const g2 = globalThis as { __said2?: number }; if (g2.__said2 !== Math.floor(frame)) { g2.__said2 = Math.floor(frame); let root: THREE.Object3D = object; while (root.parent) root = root.parent; root.traverse((q) => { if ((q as THREE.Camera).isCamera) console.log('DBG CAM ' + Math.floor(frame) + ' ' + q.type + ' pos ' + q.position.toArray().map((v) => v.toFixed(1)).join(',') + ' near ' + (q as THREE.PerspectiveCamera).near + ' far ' + (q as THREE.PerspectiveCamera).far + ' fov ' + (q as THREE.PerspectiveCamera).fov) }); console.log('DBG LOCALCLIP ' + JSON.stringify((sill.material as THREE.Material).clippingPlanes) + ' poff ' + (sill.material as THREE.Material).polygonOffset + ' side ' + (sill.material as THREE.Material).side + ' stencil ' + (sill.material as THREE.Material).stencilWrite) } } }\n")
open(p,'w').write(s)

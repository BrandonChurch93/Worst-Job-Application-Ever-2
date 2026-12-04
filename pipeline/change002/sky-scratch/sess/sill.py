import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep("import { studio } from '../post/studio'\n","import { studio } from '../post/studio'\nimport { materials } from '../shell/materials'\n")
rep("  // veil: the storm's shade,","  // sill: the page's own ground carried on past its lower edge in the one row of the film where the Submit button comes out: that lens looks past the edge while the room is still light, and what lay there was the slab's dark side and the far ground. How far down past the edge and how far past each side, px.\n  sill: { down: 700, side: 400 },\n  // veil: the storm's shade,")
rep("  plug.visible = false\n","""  plug.visible = false
  const sillGeo = new THREE.PlaneGeometry(PAGE.w + BEYOND.sill.side * 2, BEYOND.sill.down).translate(0, -PAGE.h / 2 - BEYOND.sill.down / 2, 0)
  for (let i = 0; i < sillGeo.attributes.uv!.count; i++) sillGeo.attributes.uv!.setXY(i, sillGeo.attributes.position!.getX(i), sillGeo.attributes.position!.getY(i))
  const sill = new THREE.Mesh(sillGeo, materials().ceramic)
  sill.receiveShadow = true
  sill.frustumCulled = false
  sill.visible = false
""")
rep("object.add(sky, bed, plug, ","object.add(sky, bed, plug, sill, ")
rep("    plug.visible = bedWhole(frame)\n","    plug.visible = bedWhole(frame)\n    sill.visible = bedWhole(frame) && (globalThis as { __cone?: string }).__cone !== 'sill0'\n")
rep("bed.geometry, plug.geometry, ","bed.geometry, plug.geometry, sillGeo, ")
open(p,'w').write(s)

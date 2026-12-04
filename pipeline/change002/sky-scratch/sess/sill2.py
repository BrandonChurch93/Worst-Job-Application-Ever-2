import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep("import { studio } from '../post/studio'\n","import { studio } from '../post/studio'\nimport { materials } from '../shell/materials'\n")
rep("import { rnd } from './change'","import { rnd, shake } from './change'")
rep("import { BREAKS, CUE, SCENE, filmFrameNow } from '../boss/film/cues'","import { BREAKS, CUE, SCENE, filmFrameNow, sceneSecondsOf } from '../boss/film/cues'")
rep("  // veil: the storm's shade,","  // sill: the page's own ground carried on past its lower edge in the one row of the film where the Submit button comes out: that lens looks past the edge while the room is still light, and what lay there was the slab's dark side and the far ground. How far down past the edge and how far past each side it goes, how far it laps over the page and how high it lies over it, px. It is held still against the ground's knocks, which move the arena and not the page.\n  sill: { down: 700, side: 400, over: 4, lift: 0.2 },\n  // veil: the storm's shade,")
rep("  plug.visible = false\n","""  plug.visible = false
  const sillGeo = new THREE.PlaneGeometry(PAGE.w + BEYOND.sill.side * 2, BEYOND.sill.down + BEYOND.sill.over).translate(0, -PAGE.h / 2 + BEYOND.sill.over - (BEYOND.sill.down + BEYOND.sill.over) / 2, BEYOND.sill.lift)
  for (let i = 0; i < sillGeo.attributes.uv!.count; i++) sillGeo.attributes.uv!.setXY(i, sillGeo.attributes.position!.getX(i), sillGeo.attributes.position!.getY(i))
  const sill = new THREE.Mesh(sillGeo, materials().ceramic)
  sill.receiveShadow = true
  sill.frustumCulled = false
  sill.visible = false
""")
rep("object.add(sky, bed, plug, ","object.add(sky, bed, plug, sill, ")
rep("    plug.visible = bedWhole(frame)\n","""    plug.visible = bedWhole(frame)
    sill.visible = bedWhole(frame)
    if (sill.visible && frame !== null) {
      const k = shake(view.time - (sceneSecondsOf(frame) - sceneSecondsOf(Math.floor(frame))), view.breaks.map((b) => b.at))
      sill.rotation.z = k.roll
      sill.position.set(-k.x * Math.cos(k.roll) - k.y * Math.sin(k.roll), -k.x * Math.sin(k.roll) + k.y * Math.cos(k.roll), 0)
    }
""")
rep("bed.geometry, plug.geometry, ","bed.geometry, plug.geometry, sillGeo, ")
open(p,'w').write(s)

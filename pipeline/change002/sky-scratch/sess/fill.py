import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep("// Whether the plates of the far ground are left out at a film frame: see `skirt.above`.\n",
"// Whether the far ground is drawn under the page too at a film frame: in the film's first row the lens looks down on the page before the arena stands, and the gap round the page's edge showed the sky as a flat band; it is decided for the whole row, so it comes and goes on a cut only.\nexport function bedWhole(frame: number | null): boolean {\n  const row = frame === null ? null : sceneRow(Math.floor(frame))\n  return row !== null && row === sceneRow(CUE.ARRIVAL + 1)\n}\n\n// Whether the plates of the far ground are left out at a film frame: see `skirt.above`.\n")
rep("  bed.frustumCulled = false\n","  bed.frustumCulled = false\n  const plug = new THREE.Mesh(new THREE.PlaneGeometry(inner * 2, innerY * 2), bedMat)\n  plug.position.z = s.bed\n  plug.frustumCulled = false\n  plug.visible = false\n")
rep("object.add(sky, bed, plates,","object.add(sky, bed, plug, plates,")
rep("    plates.visible = !platesOut(frame)\n","    plates.visible = !platesOut(frame)\n    plug.visible = bedWhole(frame)\n")
rep("g of [sky.geometry, bed.geometry, veil.geometry,","g of [sky.geometry, bed.geometry, plug.geometry, veil.geometry,")
open(p,'w').write(s)

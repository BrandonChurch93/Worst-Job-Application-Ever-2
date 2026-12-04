import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep("uSharp: { value: new THREE.Vector2(b.sharp[0], 1) } }","uSharp: { value: new THREE.Vector2(b.sharp[0], 1) }, uThrough: { value: new THREE.Vector2(1, 0) } }")
rep("uniform vec2 uSpan; uniform vec2 uSharp; varying float vU; varying float vT; varying float vW; varying float vDeep;\n      void main() {\n",
    "uniform vec2 uSpan; uniform vec2 uSharp; uniform vec2 uThrough; varying float vU; varying float vT; varying float vW; varying float vDeep;\n      void main() {\n")
rep("        vU = aSide.x; vT = aSide.w; vW = aSide.y;\n        vDeep","        vU = aSide.x; vT = aSide.w * (uThrough.y > uThrough.x ? smoothstep(uThrough.x, uThrough.y, position.z) : 1.0); vW = aSide.y;\n        vDeep")
rep("  bolt.visible = cone.visible = boltMark.visible = boltDeep.visible = false\n",
"""  bolt.visible = cone.visible = boltMark.visible = boltDeep.visible = false
  const boltThrough = new THREE.Mesh(boltLine.geo, boltMat)
  boltThrough.frustumCulled = false
  boltThrough.renderOrder = boltThrough.userData.order = 32
  boltThrough.visible = false
  let throughK = 0, heldK = 0
  const throughAt = new THREE.Vector2(1, 0)
  boltThrough.onBeforeRender = () => { heldK = boltMat.uniforms.uK!.value as number; boltMat.uniforms.uK!.value = heldK * throughK; boltMat.uniforms.uThrough!.value.copy(throughAt); boltMat.uniformsNeedUpdate = true }
  boltThrough.onAfterRender = () => { boltMat.uniforms.uK!.value = heldK; boltMat.uniforms.uThrough!.value.set(1, 0); boltMat.uniformsNeedUpdate = true }
""")
rep("cone, lit, splash, bolt, answer, flare, boltMark, boltDeep)","cone, lit, splash, bolt, boltThrough, answer, flare, boltMark, boltDeep)")
rep("    bolt.renderOrder = bolt.userData.order = bo.behind[behind ? 0 : 2]\n",
"""    bolt.renderOrder = bolt.userData.order = bo.behind[behind ? 0 : 2]
    { const w = (((globalThis as { __cone?: string }).__cone ?? '').split('T:')[1] ?? '0:0:0').split(':').map(Number)
      throughK = w[0] ?? 0
      throughAt.set(called.z + (called.high - called.z) * (w[1] ?? 0), called.z + (called.high - called.z) * (w[2] ?? 0)) }
    boltThrough.visible = behind && bolt.visible && throughK > 0
""")
open(p,'w').write(s)

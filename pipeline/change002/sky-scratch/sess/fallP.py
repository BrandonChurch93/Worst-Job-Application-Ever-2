import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
PART="const wayPart = (k: string): number[] => { const p = ((globalThis as { __cone?: string }).__cone ?? '').split('|').find((v) => v.startsWith(k + ':')); return p ? p.slice(k.length + 1).split(':').map(Number) : [] }\n"
rep("function boltStuff(): BoltStuff {\n", PART+"function boltStuff(): BoltStuff {\n")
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
    { const w = wayPart('T')
      throughK = w[0] ?? 0
      throughAt.set(called.z + (called.high - called.z) * (w[1] ?? 0), called.z + (called.high - called.z) * (w[2] ?? 0))
      const e = wayPart('S'), mine = e.length > 0 && called.n === 10
      skyMat.uniforms.uSoftE!.value.set(mine ? e[0]! : -1, mine ? e[1]! : 0)
      if (mine && !flared) { skyMat.uniforms.uBoltAt!.value.z = BEYOND.deck.patch[0] * (e[2] ?? 1); if ((e[3] ?? 0) > 0 && age >= e[3]!) skyMat.uniforms.uBoltAt!.value.w = 0 } }
    boltThrough.visible = behind && bolt.visible && throughK > 0
""")
rep("const own = b.at[key], taper = own && 'taper' in own ? own.taper : [1, 1], last = path.fine.length - 1",
    "const own = b.at[key], tp = wayPart('P'), taper = key === 10 && tp.length === 2 ? tp : own && 'taper' in own ? own.taper : [1, 1], last = path.fine.length - 1")
rep("    for (const fork of path.forks) for (let i = 1,","    const fw = key === 10 && tp.length === 2 ? (tp[0]! + tp[1]!) / 2 : 1\n    for (const fork of path.forks) for (let i = 1,")
rep("boltLine.put(n++, fork[i - 1]!, fork[i]!, b.wide * (","boltLine.put(n++, fork[i - 1]!, fork[i]!, fw * b.wide * (")
rep("uFlared: { value: 0 },","uFlared: { value: 0 }, uSoftE: { value: new THREE.Vector2(-1, 0) },")
rep("uniform vec4 uLit; uniform float uFlared;","uniform vec4 uLit; uniform float uFlared; uniform vec2 uSoftE;")
rep("          col += patchLit * mix(min(1.0, max(0.0, ${BEYOND.deck.most.toFixed(2)} - max(col.r, max(col.g, col.b))) / max(patchLit.b, 0.001)), 1.0, uFlared);",
    "          col += patchLit * mix(min(1.0, max(0.0, ${BEYOND.deck.most.toFixed(2)} - max(col.r, max(col.g, col.b))) / max(patchLit.b, 0.001)) * smoothstep(uSoftE.x, uSoftE.y, pr), 1.0, uFlared);")
open(p,'w').write(s)

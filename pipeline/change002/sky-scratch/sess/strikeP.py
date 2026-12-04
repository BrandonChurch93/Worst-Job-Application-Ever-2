import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
PART="const wayPart = (k: string): number[] => { const p = ((globalThis as { __cone?: string }).__cone ?? '').split('|').find((v) => v.startsWith(k + ':')); return p ? p.slice(k.length + 1).split(':').map(Number) : [] }\n"
rep("function boltStuff(): BoltStuff {\n", PART+"function boltStuff(): BoltStuff {\n")
rep("    const glows = age < bo.full ? 1 : age >= bo.again[0] && age < bo.lives ? bo.again[1] : 0\n",
"""    const lv = wayPart('L'), l2 = wayPart('L2'), mineN = called.n === 10, age2 = age - bo.again[0]
    const glows = (age < bo.full ? 1 : age >= bo.again[0] && age < bo.lives ? bo.again[1] : 0) * (mineN && age < bo.full && lv.length > age ? lv[age]! : mineN && age2 >= 0 && l2.length > age2 ? l2[age2]! : 1)
    { const lw = wayPart('W'), w2 = wayPart('W2'), lf = wayPart('F'); lifeW = mineN && age < bo.full && lw.length > age ? lw[age]! : mineN && age2 >= 0 && w2.length > age2 ? w2[age2]! : 1; lifeForks = mineN && lf.length > 0 && age >= lf[0]! && age < bo.full ? 1 : 0 }
""")
rep("  const strike = (key: number, ex: number, ey: number, ez: number, turn: number, high: number): void => {\n","  let lifeW = 1, lifeForks = 0\n  const strike = (key: number, ex: number, ey: number, ez: number, turn: number, high: number): void => {\n")
rep("const wide = (i: number): number => b.wide * (taper[0]!","const wide = (i: number): number => lifeW * b.wide * (taper[0]!")
rep("    for (const fork of path.forks) for (let i = 1,","    for (const fork of path.forks.slice(0, path.forks.length - lifeForks)) for (let i = 1,")
rep("fat * b.wide * (","lifeW * fat * b.wide * (",2)
rep("uFlared: { value: 0 },","uFlared: { value: 0 }, uSoftE: { value: new THREE.Vector2(-1, 0) },")
rep("uniform vec4 uLit; uniform float uFlared;","uniform vec4 uLit; uniform float uFlared; uniform vec2 uSoftE;")
rep("          col += patchLit * mix(min(1.0, max(0.0, ${BEYOND.deck.most.toFixed(2)} - max(col.r, max(col.g, col.b))) / max(patchLit.b, 0.001)), 1.0, uFlared);",
    "          col += patchLit * mix(min(1.0, max(0.0, ${BEYOND.deck.most.toFixed(2)} - max(col.r, max(col.g, col.b))) / max(patchLit.b, 0.001)) * smoothstep(uSoftE.x, uSoftE.y, pr), 1.0, uFlared);")
rep("uFoot: { value: new THREE.Vector3(s.foot[0], s.foot[1], 0) } }","uFoot: { value: new THREE.Vector3(s.foot[0], s.foot[1], 0) }, uStrike: { value: new THREE.Vector4() }, uStrikeLit: { value: new THREE.Vector4(0, 0, 0, 1) } }")
rep("uniform vec3 uLeast; uniform vec3 uFoot;\\nvoid main() {","uniform vec3 uLeast; uniform vec3 uFoot; uniform vec4 uStrike; uniform vec4 uStrikeLit;\\nvoid main() {")
rep("(uSkyLit * max(upward, 0.0) + uLeast) * uHazeK;\\n","(uSkyLit * max(upward, 0.0) + uLeast) * uHazeK;\\n  { vec3 toS = uStrike.xyz + vViewPosition; float sd = length(toS); vec3 sl = toS / sd; vec3 sv = normalize(vViewPosition); gl_FragColor.rgb += uStrikeLit.rgb * uStrike.w * (max(dot(normal, sl), 0.0) + pow(1.0 - max(dot(normal, sv), 0.0), 2.0) * max(dot(-sv, sl), 0.0)) / (1.0 + sd * sd / (uStrikeLit.w * uStrikeLit.w)); }\\n")
rep("  const boltThrough = new THREE.Mesh(boltLine.geo, boltMat)\n",
"""  const groundMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 }, uColour: { value: v3(BEYOND.bolt.colour) } },
    vertexShader: /* glsl */ `varying vec2 vAt; void main() { vAt = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uK; uniform vec3 uColour; varying vec2 vAt; void main() { float r = length(vAt); gl_FragColor = vec4(uColour * uK * exp(-r * r * 4.0) * (1.0 - smoothstep(0.7, 1.0, r)), 1.0); }`,
  })
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), groundMat)
  ground.frustumCulled = false
  ground.renderOrder = ground.userData.order = BEYOND.bolt.behind[1]
  ground.visible = false
  const strikeL = new THREE.Vector3(), strikeV = new THREE.Vector3()
  let strikeK = 0
  const boltThrough = new THREE.Mesh(boltLine.geo, boltMat)
""")
rep("cone, lit, splash, bolt, boltThrough, answer,","cone, lit, splash, bolt, ground, boltThrough, answer,")
rep("    skyMat.uniforms.uEye!.value.set(near.x, near.y)\n","    skyMat.uniforms.uEye!.value.set(near.x, near.y)\n    object.localToWorld(strikeV.copy(strikeL)).applyMatrix4(camera.matrixWorldInverse)\n    plateLit.uStrike.value.set(strikeV.x, strikeV.y, strikeV.z, strikeK)\n")
rep("    if (through !== null) throughAt.set(called.z + (called.high - called.z) * through[0], called.z + (called.high - called.z) * through[1])\n",
"""    if (through !== null) throughAt.set(called.z + (called.high - called.z) * through[0], called.z + (called.high - called.z) * through[1])
    { const first = age < bo.full, t = wayPart(first ? 'T' : 'T2'), i = first ? age : age2
      if (mineN && i >= 0 && t.length >= 2 * i + 2) throughAt.set(called.z + (called.high - called.z) * t[2 * i]!, called.z + (called.high - called.z) * t[2 * i + 1]!)
      const e = wayPart('S'), soft = e.length > 0 && mineN
      skyMat.uniforms.uSoftE!.value.set(soft ? e[0]! : -1, soft ? e[1]! : 0)
      if (soft && !flared) skyMat.uniforms.uBoltAt!.value.z = BEYOND.deck.patch[0] * (e[2] ?? 1)
      const g = wayPart('G'), r = wayPart('R'), mine = lands && mineN && bolt.visible && glows > 0
      ground.visible = mine && g.length > 1
      if (ground.visible) { ground.position.set(fx, fy, called.z + 1); ground.scale.set(g[0]! * 2, g[0]! * 2, 1); groundMat.uniforms.uK!.value = g[1]! * glows }
      strikeL.set(fx, fy, called.z)
      strikeK = mine && r.length > 1 ? r[0]! * glows : 0
      plateLit.uStrikeLit.value.set(bo.colour[0], bo.colour[1], bo.colour[2], r[1] ?? 1) }
""")
open(p,'w').write(s)

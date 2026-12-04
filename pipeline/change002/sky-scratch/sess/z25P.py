import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
rep("""  const edgeTarget = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, stencilBuffer: true })
  edgeTarget.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedInt248Type)
  edgeTarget.depthTexture.format = THREE.DepthStencilFormat
  edgeTarget.depthTexture.minFilter = edgeTarget.depthTexture.magFilter = THREE.NearestFilter
  const edgeMat = new THREE.ShaderMaterial({
""","""  const edgeTargets = [0, 1].map(() => {
    const t = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, stencilBuffer: true })
    t.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedInt248Type)
    t.depthTexture.format = THREE.DepthStencilFormat
    t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter
    return t
  })
  const edgeStuff = (): THREE.ShaderMaterial => new THREE.ShaderMaterial({
""")
rep("uniforms: { tDepth: { value: edgeTarget.depthTexture }, tSeen: { value: edgeTarget.texture }, uPixel:","uniforms: { tDepth: { value: edgeTargets[0]!.depthTexture }, tSeen: { value: edgeTargets[0]!.texture }, tOther: { value: edgeTargets[1]!.depthTexture }, uShut: { value: new THREE.Vector2(1, 0) }, uOn: { value: 1 }, uPixel:")
rep("""      varying vec2 vUv;
      vec3 placeOf(vec2 uv) {""","""      uniform sampler2D tOther; uniform vec2 uShut; uniform float uOn;
      varying vec2 vUv;
      float heldAt(vec2 uv, float d0) {
        if (uShut.x >= 1.0) return 1.0;
        float q0 = 1.0 - d0, same = 0.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          float q = 1.0 - texture2D(tOther, uv + vec2(float(i), float(j)) * uPixel).x;
          same = max(same, step(abs(q - q0), uShut.y * max(q, q0)));
        }
        return mix(uShut.x, 1.0, same);
      }
      vec3 placeOf(vec2 uv) {""")
rep("        return (rim + face) * inside * warm;","        return (rim + face) * inside * warm * heldAt(uv, d0);")
rep("""      void main() {
        vec3 w = vec3(0.3, 0.6, 0.1);
        float own = lightAt(vUv)""","""      void main() {
        if (uOn <= 0.0) discard;
        vec3 w = vec3(0.3, 0.6, 0.1);
        float own = lightAt(vUv)""")
a=s.index("  const edge = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position'")
b=s.index("    u.uPixel!.value.set(1 / size.x, 1 / size.y)\n")
s=s[:a]+"""  const edgeMat = edgeStuff(), lateMat = edgeStuff()
  const edge = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), edgeMat)
  const late = new THREE.Mesh(edge.geometry, lateMat)
  edge.frustumCulled = late.frustumCulled = false
  edge.renderOrder = edge.userData.order = late.renderOrder = late.userData.order = BEYOND.bolt.behind[1]
  edge.visible = late.visible = false
  const edgeAt = new THREE.Vector3(), edgeLamp = new THREE.Vector3(), edgeSeen = new THREE.Vector3(), edgeNow = { wide: 0, hold: 1, step: 0, lone: 1 }
  const shut = { of: -1, drawn: 0, posed: false, part: 0, alone: false }
  let peeking = false
  edge.onBeforeRender = late.onBeforeRender = (renderer, scene, camera): void => {
    if (peeking || !shut.posed) return
    shut.posed = false
    const was = renderer.getRenderTarget(), u = edgeMat.uniforms, v = lateMat.uniforms
    const now = edgeTargets[shut.drawn % 2]!, other = edgeTargets[(shut.drawn + 1) % 2]!, first = shut.drawn === 0
    if (first) shut.alone = shut.part === 0 || shut.part >= edgeNow.lone
    u.uWideE!.value = edgeNow.wide * px(renderer)
    if (now.width !== size.x || now.height !== size.y) now.setSize(size.x, size.y)
    const keep = { auto: renderer.shadowMap.autoUpdate, need: renderer.shadowMap.needsUpdate, info: { ...renderer.info.render }, late: late.visible }
    peeking = true
    edge.visible = late.visible = false
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = false
    renderer.setRenderTarget(now)
    renderer.clear(true, true, true)
    renderer.render(scene, camera)
    renderer.setRenderTarget(was)
    renderer.shadowMap.autoUpdate = keep.auto
    renderer.shadowMap.needsUpdate = keep.need
    Object.assign(renderer.info.render, keep.info)
    edge.visible = true
    late.visible = keep.late
    peeking = false
    shut.drawn++
    u.tDepth!.value = now.depthTexture
    u.tSeen!.value = now.texture
    u.tOther!.value = other.depthTexture
    u.uOn!.value = first && !shut.alone ? 0 : 1
    u.uShut!.value.set(first ? 1 : edgeNow.hold, edgeNow.step)
"""+s[b:]
rep("""    u.uAtUv!.value.set(edgeSeen.x * 0.5 + 0.5, edgeSeen.y * 0.5 + 0.5)
  }
""","""    u.uAtUv!.value.set(edgeSeen.x * 0.5 + 0.5, edgeSeen.y * 0.5 + 0.5)
    if (!first || shut.alone) return
    for (const name of Object.keys(u)) {
      const from = u[name]!.value as unknown, to = v[name]!
      if (from instanceof THREE.Vector2 || from instanceof THREE.Vector3 || from instanceof THREE.Vector4 || from instanceof THREE.Matrix4) (to.value as { copy(o: unknown): void }).copy(from)
      else to.value = from
    }
    v.uOn!.value = 1
    v.uShut!.value.set(edgeNow.hold, edgeNow.step)
  }
""")
rep("lit, splash, edge, bolt, footDab,","lit, splash, edge, late, bolt, footDab,")
rep("    footDab.visible = smokeGlow.visible = edge.visible = false\n","    footDab.visible = smokeGlow.visible = edge.visible = late.visible = false\n")
rep("""      if (edge.visible) {
        edgeAt.set(""","""      if (edge.visible) {
        if (Number.isInteger(frame) || Math.floor(frame) !== shut.of) { shut.of = Math.floor(frame); shut.drawn = 0; shut.alone = false }
        shut.posed = true
        shut.part = frame - Math.floor(frame)
        late.visible = shut.drawn === 1 && !shut.alone
        const way = String((globalThis as { __cone?: unknown }).__cone ?? 'A')
        edgeNow.hold = way === 'A' ? e.shut[0] : way === 'O' ? 1 : Number(way.slice(1))
        edgeNow.step = e.shut[1]
        edgeNow.lone = e.shut[2]
        edgeAt.set(""")
rep("colour: [0.6, 0.78, 1] } }","colour: [0.6, 0.78, 1], shut: [0.25, 0.03, 0.2] } }")
open(p,'w').write(s)

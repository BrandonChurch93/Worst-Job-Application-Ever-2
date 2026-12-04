import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
PART="const wayPart = (k: string): number[] => { const p = ((globalThis as { __cone?: string }).__cone ?? '').split('|').find((v) => v.startsWith(k + ':')); return p ? p.slice(k.length + 1).split(':').map(Number) : [] }\n"
rep("function boltStuff(): BoltStuff {\n", PART+"function boltStuff(): BoltStuff {\n")
rep("for (const r of b.rings) for (let i = 0; i < b.round; i++) {\n      const a = (i / b.round) * Math.PI * 2, at = { x: PAGE.w / 2 + Math.cos(a) * r, y: PAGE.h / 2 - Math.sin(a) * r, z: b.under, half: 0 }",
    "for (const r of (n === 10 && wayPart('U').length > 1 ? [wayPart('U')[1]!] : b.rings)) for (let i = 0; i < b.round; i++) {\n      const a = (i / b.round) * Math.PI * 2, at = { x: PAGE.w / 2 + Math.cos(a) * r, y: PAGE.h / 2 - Math.sin(a) * r, z: n === 10 && wayPart('U').length > 0 ? wayPart('U')[0]! : b.under, half: 0 }")
rep("const lands = down && called.z === bo.under","const lands = down && called.z < 0")
rep("uColour: { value: v3(BEYOND.bolt.colour) }, uSoft: { value: 0 } },","uColour: { value: v3(BEYOND.bolt.colour) }, uSoft: { value: 0 }, uFlat: { value: 1 } },")
rep("uniform float uK; uniform vec3 uColour; uniform float uSoft;\n","uniform float uK; uniform vec3 uColour; uniform float uSoft; uniform float uFlat;\n")
rep("uSoft > 0.0 ? ${BEYOND.bolt.landed[3].toFixed(2)} : 1.0","uSoft > 0.0 ? uFlat : 1.0")
rep("    if (lands) flare.position.set(fx, fy, called.z * (1 - bo.landed[4]))\n",
"    const sB = called.n === 10 ? wayPart('B') : [], sS = called.n === 10 ? wayPart('BS') : []\n    if (lands) flare.position.set(fx, fy, called.z * (1 - (sS[3] ?? bo.landed[4])))\n")
rep("flareMat.uniforms.uSoft!.value = lands ? bo.landed[2] : 0","flareMat.uniforms.uSoft!.value = lands ? (sS[2] ?? bo.landed[2]) : 0\n    flareMat.uniforms.uFlat!.value = sS[1] ?? bo.landed[3]")
rep("flareMat.uniforms.uWide!.value = lands ? bo.landed[0] :","flareMat.uniforms.uWide!.value = lands ? (sS[0] ?? bo.landed[0]) :")
rep("lands ? bo.landed[1] * glows * (life ? life.ball : 1) :","lands ? bo.landed[1] * (sB.length > 0 ? (sB[age] ?? 0) : glows * (life ? life.ball : 1)) :")
rep("    const own = b.at[key], taper = own && 'taper' in own ? own.taper : [1, 1], last","    const own = b.at[key], taper = key === 10 && wayPart('TP').length > 1 ? wayPart('TP') : own && 'taper' in own ? own.taper : [1, 1], last")
rep("(beside ? BEYOND.bolt.near.room : BEYOND.deck.wide) : 1))","(beside ? BEYOND.bolt.near.room : BEYOND.deck.wide) : 1) * (called.n === 10 ? (wayPart('E')[0] ?? 1) : 1))")

MESH = r'''  const burstMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: 1 }, uColour: { value: v3(BEYOND.bolt.colour) }, uCore: { value: new THREE.Vector2(0.4, 0.12) }, uSpikes: { value: 0 }, uThin: { value: 1.2 } },
    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uWide * uPx; }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec3 uColour; uniform float uWide; uniform float uPx; uniform vec2 uCore; uniform float uSpikes; uniform float uThin;
      float spike(vec2 p, float turn, float len, float px) {
        vec2 d = vec2(cos(turn), sin(turn));
        float t = dot(p, d), off = abs(p.x * d.y - p.y * d.x), w = max(0.0, 1.0 - t / len) * uThin * px;
        return step(0.0, t) * step(t, len) * (1.0 - smoothstep(w, w + px, off));
      }
      void main() {
        vec2 p = (gl_PointCoord - 0.5) * 2.0;
        p.y = -p.y;
        float px = 2.0 / (uWide * uPx);
        float e = length(p / uCore);
        float core = 1.0 - smoothstep(0.75, 1.0, e);
        float rays = max(max(spike(p, 0.40, 0.8, px), spike(p, 1.22, 0.55, px)), max(spike(p, 1.95, 0.7, px), spike(p, 2.78, 0.6, px)));
        gl_FragColor = vec4(uColour * uK * max(core, rays * uSpikes), 1.0);
      }`
  })
  const footBurst = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)), burstMat)
  footBurst.frustumCulled = false
  footBurst.renderOrder = footBurst.userData.order = BEYOND.bolt.behind[1]
  footBurst.visible = false
  const edgeTarget = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, stencilBuffer: true })
  edgeTarget.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedInt248Type)
  edgeTarget.depthTexture.format = THREE.DepthStencilFormat
  edgeTarget.depthTexture.minFilter = edgeTarget.depthTexture.magFilter = THREE.NearestFilter
  const edgeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { tDepth: { value: edgeTarget.depthTexture }, tSeen: { value: edgeTarget.texture }, uPixel: { value: new THREE.Vector2(1, 1) }, uUnproj: { value: new THREE.Matrix4() }, uAt: { value: new THREE.Vector3() }, uAtUv: { value: new THREE.Vector2() }, uMid: { value: new THREE.Vector3() },
      uEdge: { value: new THREE.Vector4() }, uWithin: { value: new THREE.Vector2(1200, 1400) }, uWideE: { value: 2 }, uColour: { value: new THREE.Vector3(0.6, 0.78, 1) } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDepth; uniform sampler2D tSeen; uniform vec2 uPixel; uniform mat4 uUnproj; uniform vec3 uAt; uniform vec2 uAtUv; uniform vec3 uMid; uniform vec4 uEdge; uniform vec2 uWithin; uniform float uWideE; uniform vec3 uColour;
      varying vec2 vUv;
      void main() {
        float d0 = texture2D(tDepth, vUv).x;
        if (d0 >= 1.0) discard;
        vec2 dir = normalize((uAtUv - vUv) / uPixel) * uPixel;
        float q0 = 1.0 - d0, hit = 0.0;
        for (int i = 1; i <= 12; i++) {
          if (float(i) > uWideE) break;
          float qf = 1.0 - texture2D(tDepth, vUv + dir * float(i)).x, qb = 1.0 - texture2D(tDepth, vUv - dir * float(i)).x;
          hit = max(hit, step(uEdge.z, (min(2.0 * q0 - qb, q0) - qf) / q0));
        }
        vec4 w = uUnproj * vec4(vUv * 2.0 - 1.0, d0 * 2.0 - 1.0, 1.0);
        vec3 at = w.xyz / w.w;
        float far = max(0.0, 1.0 - length(at - uAt) / uEdge.y);
        float inside = 1.0 - smoothstep(uWithin.x, uWithin.y, length(at - uMid));
        vec3 seen = texture2D(tSeen, vUv).rgb;
        inside *= 1.0 - smoothstep(0.06, 0.12, seen.r) * (1.0 - smoothstep(0.5, 0.65, seen.b / max(seen.r, 0.001)));
        gl_FragColor = uEdge.w > 0.0 ? vec4(seen * hit * 3.0, 1.0) : vec4(uColour * uEdge.x * hit * inside * far * far, 1.0);
      }`
  })
  const edge = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), edgeMat)
  edge.frustumCulled = false
  edge.renderOrder = edge.userData.order = BEYOND.bolt.behind[1]
  edge.visible = false
  const edgeAt = new THREE.Vector3(), edgeSeen = new THREE.Vector3()
  let peeking = false
  edge.onBeforeRender = (renderer, scene, camera): void => {
    if (peeking) return
    const was = renderer.getRenderTarget()
    px(renderer)
    if (edgeTarget.width !== size.x || edgeTarget.height !== size.y) edgeTarget.setSize(size.x, size.y)
    const keep = { auto: renderer.shadowMap.autoUpdate, need: renderer.shadowMap.needsUpdate, info: { ...renderer.info.render } }
    if ((wayPart('X')[5] ?? 1) > 0) {
      peeking = true
      edge.visible = false
      renderer.shadowMap.autoUpdate = false
      renderer.shadowMap.needsUpdate = false
      renderer.setRenderTarget(edgeTarget)
      renderer.clear(true, true, true)
      renderer.render(scene, camera)
      renderer.setRenderTarget(was)
      renderer.shadowMap.autoUpdate = keep.auto
      renderer.shadowMap.needsUpdate = keep.need
      Object.assign(renderer.info.render, keep.info)
      edge.visible = true
      peeking = false
    }
    edgeMat.uniforms.uPixel!.value.set(1 / size.x, 1 / size.y)
    edgeMat.uniforms.uWideE!.value = (wayPart('X')[1] ?? 2) * (size.y / 540)
    edgeMat.uniforms.uUnproj!.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
    object.localToWorld(edgeMat.uniforms.uAt!.value.copy(edgeAt))
    object.localToWorld(edgeMat.uniforms.uMid!.value.set(0, 0, 0))
    edgeSeen.copy(edgeMat.uniforms.uAt!.value).project(camera)
    edgeMat.uniforms.uAtUv!.value.set(edgeSeen.x * 0.5 + 0.5, edgeSeen.y * 0.5 + 0.5)
  }
  const boltThrough = new THREE.Mesh(boltLine.geo, boltMat)
'''
rep("  const boltThrough = new THREE.Mesh(boltLine.geo, boltMat)\n", MESH)
# px and size are defined after; move burst hook later
rep("  answer.onBeforeRender = (renderer): void => { answerMat.uniforms.uPx!.value = px(renderer) }\n","  answer.onBeforeRender = (renderer): void => { answerMat.uniforms.uPx!.value = px(renderer) }\n  footBurst.onBeforeRender = (renderer): void => { burstMat.uniforms.uPx!.value = px(renderer) }\n")
rep("cone, lit, splash, bolt, boltThrough, answer,","cone, lit, splash, edge, bolt, boltThrough, footBurst, answer,")
a="      answerMat.uniforms.uK!.value = back[1]!\n    }\n"
rep(a,a+"""    { const sC = called.n === 10 ? wayPart('C') : [], sX = called.n === 10 ? wayPart('X') : [], first = age < bo.full
      footBurst.visible = sC.length > 3 && lands && bolt.visible && glows > 0
      if (footBurst.visible) { const half = first ? 1 : 0.5
        footBurst.position.set(fx, fy, called.z + (sC[4] ?? 2)); burstMat.uniforms.uWide!.value = sC[0]! * half; burstMat.uniforms.uK!.value = sC[1]! * glows; burstMat.uniforms.uCore!.value.set(sC[2]!, sC[3]!); burstMat.uniforms.uSpikes!.value = age === 0 ? 1 : 0; burstMat.uniforms.uThin!.value = sC[5] ?? 1.2 }
      if (called.n === 99) console.log('DBG foot', fx.toFixed(0), fy.toFixed(0), called.z, 'him', (stands.x - PAGE.w / 2).toFixed(0), (PAGE.h / 2 - stands.y).toFixed(0))
      edge.visible = sX.length > 3 && lands && bolt.visible && glows > 0 && first
      if (edge.visible) { edgeAt.set(fx, fy, called.z + sX[4]!); edgeMat.uniforms.uEdge!.value.set(sX[0]! * glows, sX[2]!, sX[3]!, sX[7] ?? 0); edgeMat.uniforms.uWithin!.value.set(sX[6] ?? 1200, (sX[6] ?? 1200) + 200) } }
""")
rep("      if (down) strike(called.n, fx, fy, called.z, called.turn, called.high,","      if (down) strike(called.n, fx, fy, called.z, called.turn + (called.n === 10 && (wayPart('LN')[0] ?? 0) > 0 ? Math.PI : 0), called.high,")
rep("    boltThrough.visible = behind && bolt.visible && through !== null\n","    boltThrough.visible = behind && bolt.visible && through !== null && !(called.n === 10 && wayPart('TH')[0] === 0)\n")
open(p,'w').write(s)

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
      uEdge: { value: new THREE.Vector4() }, uWithin: { value: new THREE.Vector2(1200, 1400) }, uWideE: { value: 2 }, uBand: { value: 1.5 }, uShape: { value: new THREE.Vector2(1, 0) }, uEye: { value: new THREE.Vector3() }, uLight: { value: new THREE.Vector3() }, uFace: { value: new THREE.Vector3(0, 0.3, 0) }, uColour: { value: new THREE.Vector3(0.6, 0.78, 1) } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDepth; uniform sampler2D tSeen; uniform vec2 uPixel; uniform mat4 uUnproj; uniform vec3 uAt; uniform vec2 uAtUv; uniform vec3 uMid; uniform vec4 uEdge; uniform vec2 uWithin; uniform float uWideE; uniform vec3 uColour; uniform float uBand; uniform vec2 uShape; uniform vec3 uEye; uniform vec3 uLight; uniform vec3 uFace;
      vec3 placeOf(vec2 uv) { float d = texture2D(tDepth, uv).x; vec4 w = uUnproj * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return w.xyz / w.w; }
      varying vec2 vUv;
      void main() {
        float d0 = texture2D(tDepth, vUv).x;
        if (d0 >= 1.0) discard;
        vec2 dir = normalize((uAtUv - vUv) / uPixel) * uPixel;
        vec4 w = uUnproj * vec4(vUv * 2.0 - 1.0, d0 * 2.0 - 1.0, 1.0);
        vec3 at = w.xyz / w.w;
        float wide = uShape.y > 0.0 ? clamp(uWideE * uShape.y / length(at - uEye), uWideE * 0.2, uWideE) : uWideE;
        float q0 = 1.0 - d0, hit = 0.0;
        for (int i = 1; i <= 20; i++) {
          if (float(i) > wide + 0.5) break;
          float qf = 1.0 - texture2D(tDepth, vUv + dir * float(i)).x, qb = 1.0 - texture2D(tDepth, vUv - dir * float(i)).x;
          hit = max(hit, step(uEdge.z, (min(2.0 * q0 - qb, q0) - qf) / q0) * pow(max(0.0, 1.0 - (float(i) - 1.0) / wide), uBand));
        }
        float far = max(0.0, 1.0 - length(at - uAt) / uEdge.y);
        float inside = 1.0 - smoothstep(uWithin.x, uWithin.y, length(at - uMid));
        if (uFace.z > 0.0) {
          vec2 side = vec2(-dir.y / uPixel.y * uPixel.x, dir.x / uPixel.x * uPixel.y);
          vec3 n = normalize(cross(placeOf(vUv - dir * 2.0) - at, placeOf(vUv + side * 1.5) - placeOf(vUv - side * 1.5)));
          if (dot(n, uEye - at) < 0.0) n = -n;
          inside *= smoothstep(uFace.x, uFace.y, dot(n, normalize(uLight - at)));
        }
        vec3 seen = texture2D(tSeen, vUv).rgb;
        inside *= uShape.x + (1.0 - uShape.x) * clamp(dot(seen, vec3(0.3, 0.6, 0.1)) * 6.0, 0.0, 1.0);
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
    edgeMat.uniforms.uEye!.value.setFromMatrixPosition(camera.matrixWorld)
    object.localToWorld(edgeMat.uniforms.uLight!.value.copy(edgeAt).setZ(edgeAt.z + (wayPart('XF')[3] ?? 500)))
    edgeMat.uniforms.uBand!.value = wayPart('XF')[4] ?? 1.5
    edgeMat.uniforms.uShape!.value.set(wayPart('XF')[5] ?? 1, wayPart('XF')[6] ?? 0)
    edgeMat.uniforms.uFace!.value.set(wayPart('XF')[1] ?? 0, wayPart('XF')[2] ?? 0.3, wayPart('XF')[0] ?? 0)
    edgeMat.uniforms.uAtUv!.value.set(edgeSeen.x * 0.5 + 0.5, edgeSeen.y * 0.5 + 0.5)
  }
  const sparkMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: 1 }, uColour: { value: v3(BEYOND.bolt.colour) }, uT: { value: 0 }, uInner: { value: 0 } },
    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uWide * uPx; }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec3 uColour; uniform float uWide; uniform float uPx; uniform float uT; uniform float uInner;
      vec2 flown(vec2 v, float t) { return vec2(v.x * t, v.y * (1.0 - (1.0 - t) * (1.0 - t))); }
      float spark(vec2 p, vec2 v, float px) {
        vec2 a = flown(v, max(0.0, uT - 0.16)), b = flown(v, uT), ab = b - a, ap = p - a;
        float h = clamp(dot(ap, ab) / max(dot(ab, ab), 0.000001), 0.0, 1.0);
        return 1.0 - smoothstep(px * 0.6, px * 1.6, length(ap - ab * h));
      }
      void main() {
        vec2 p = (gl_PointCoord - 0.5) * 2.0;
        p.y = -p.y;
        float px = 2.0 / (uWide * uPx);
        float s = max(max(spark(p, vec2(-0.42, 0.52), px), spark(p, vec2(-0.16, 0.82), px)), max(max(spark(p, vec2(0.08, 0.6), px), spark(p, vec2(0.3, 0.74), px)), spark(p, vec2(0.55, 0.36), px)));
        float r = length(p), glow = exp(-2.4 * r * r) * (1.0 - smoothstep(0.6, 1.0, r));
        gl_FragColor = vec4(uColour * uK * (uInner > 0.0 ? glow : s), 1.0);
      }`
  })
  const sparkMat2 = sparkMat.clone()
  const footSparks = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)), sparkMat)
  const smokeGlow = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)), sparkMat2)
  for (const m of [footSparks, smokeGlow]) { m.frustumCulled = false; m.renderOrder = m.userData.order = BEYOND.bolt.behind[1]; m.visible = false }
  const boltThrough = new THREE.Mesh(boltLine.geo, boltMat)
'''
rep("  const boltThrough = new THREE.Mesh(boltLine.geo, boltMat)\n", MESH)
# px and size are defined after; move burst hook later
rep("  answer.onBeforeRender = (renderer): void => { answerMat.uniforms.uPx!.value = px(renderer) }\n","  answer.onBeforeRender = (renderer): void => { answerMat.uniforms.uPx!.value = px(renderer) }\n  footBurst.onBeforeRender = (renderer): void => { burstMat.uniforms.uPx!.value = px(renderer) }\n  footSparks.onBeforeRender = (renderer): void => { sparkMat.uniforms.uPx!.value = px(renderer) }\n  smokeGlow.onBeforeRender = (renderer): void => { sparkMat2.uniforms.uPx!.value = px(renderer) }\n")
rep("cone, lit, splash, bolt, boltThrough, answer,","cone, lit, splash, edge, bolt, boltThrough, footBurst, footSparks, smokeGlow, answer,")
a="      answerMat.uniforms.uK!.value = back[1]!\n    }\n"
rep(a,a+"""    { const sC = called.n === 10 ? wayPart('C') : [], sX = called.n === 10 ? wayPart('X') : [], first = age < bo.full
      footBurst.visible = sC.length > 3 && lands && bolt.visible && glows > 0
      if (footBurst.visible) { const half = first ? 1 : 0.5
        footBurst.position.set(fx, fy, called.z + (sC[4] ?? 2)); burstMat.uniforms.uWide!.value = sC[0]! * half; burstMat.uniforms.uK!.value = sC[1]! * glows; burstMat.uniforms.uCore!.value.set(sC[2]!, sC[3]!); burstMat.uniforms.uSpikes!.value = age === 0 ? 1 : 0; burstMat.uniforms.uThin!.value = sC[5] ?? 1.2 }
      { const sP = called.n === 10 ? wayPart('SP') : [], sG = called.n === 10 ? wayPart('GL') : [], sE = called.n === 10 ? wayPart('EN') : [], second = age >= 7
        footSparks.visible = sP.length > 1 && lands && age >= 1 && age <= 4
        if (footSparks.visible) { footSparks.position.set(fx, fy, called.z + (sC[4] ?? 2)); sparkMat.uniforms.uWide!.value = sP[0]!; sparkMat.uniforms.uK!.value = sP[1]! * (1 - (age - 1) * (sP[2] ?? 0.2)); sparkMat.uniforms.uT!.value = age / 4; sparkMat.uniforms.uInner!.value = 0 }
        smokeGlow.visible = sG.length > 3 && lands && bolt.visible && glows > 0 && second
        if (smokeGlow.visible) { smokeGlow.position.set(fx + sG[2]!, fy + (sG[4] ?? 0), called.z + sG[3]!); sparkMat2.uniforms.uWide!.value = sG[0]!; sparkMat2.uniforms.uK!.value = sG[1]! * glows; sparkMat2.uniforms.uInner!.value = 1 }
        boltMat.uniforms.uEnds!.value.set(sE.length > 1 && second ? sE[0]! : 1, sE.length > 1 && second ? sE[1]! : 0) }
      edge.visible = sX.length > 3 && lands && bolt.visible && glows > 0 && first
      if (edge.visible) { edgeAt.set(fx, fy, called.z + sX[4]!); edgeMat.uniforms.uEdge!.value.set(sX[0]! * (wayPart('XA').length > 0 ? (wayPart('XA')[age] ?? 0) : glows), sX[2]!, sX[3]!, sX[7] ?? 0); edgeMat.uniforms.uWithin!.value.set(sX[6] ?? 1200, (sX[6] ?? 1200) + 200) } }
""")
rep("      if (down) strike(called.n, fx, fy, called.z, called.turn, called.high,","      if (down) strike(called.n, fx, fy, called.z, called.turn + (called.n === 10 && (wayPart('LN')[0] ?? 0) > 0 ? Math.PI : 0), called.high,")
rep("    boltThrough.visible = behind && bolt.visible && through !== null\n","    boltThrough.visible = behind && bolt.visible && through !== null && !(called.n === 10 && wayPart('TH')[0] === 0)\n")
rep("uThrough: { value: new","uEnds: { value: new THREE.Vector2(1, 0) }, uThrough: { value: new")
rep("uniform vec2 uSharp; uniform vec2 uThrough; varying float vU; varying float vT; varying float vW; varying float vDeep;","uniform vec2 uSharp; uniform vec2 uThrough; uniform vec2 uEnds; varying float vU; varying float vT; varying float vW; varying float vDeep;")
rep("vT = aSide.w * (uThrough.y > uThrough.x ? smoothstep(uThrough.x, uThrough.y, position.z) : 1.0); vW = aSide.y;","vT = aSide.w * (uThrough.y > uThrough.x ? smoothstep(uThrough.x, uThrough.y, position.z) : 1.0) * (uEnds.y > uEnds.x ? smoothstep(uEnds.x, uEnds.y, position.z) : 1.0); vW = aSide.y;")

def cut(a, b):
    i = s.index(a); j = s.index(b, i)
    return i, j
i, j = cut("      vec3 placeOf(vec2 uv) {", "      }`\n  })\n  const edge = new THREE.Mesh(")
s = s[:i] + r"""      uniform vec4 uLift; uniform vec3 uSkirt; uniform vec2 uSwing; uniform vec3 uUp; uniform vec4 uTall; uniform vec3 uShow;
      float tallAt(vec3 at) { return dot(at - uMid, uUp); }
      varying vec2 vUv;
      vec3 placeOf(vec2 uv) { float d = texture2D(tDepth, uv).x; vec4 w = uUnproj * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return w.xyz / w.w; }
      float lightAt(vec2 uv) {
        float d0 = texture2D(tDepth, uv).x;
        if (d0 >= 1.0) return 0.0;
        vec2 dir = normalize((uAtUv - uv) / uPixel) * uPixel;
        vec3 at = placeOf(uv);
        float nearK = uShape.y > 0.0 ? clamp(uShape.y / length(at - uEye), 0.2, 1.0) : 1.0;
        float wide = uWideE * nearK;
        float q0 = 1.0 - d0, hit = 0.0;
        for (int i = 1; i <= 20; i++) {
          if (float(i) > wide + 0.5) break;
          float qf = 1.0 - texture2D(tDepth, uv + dir * float(i)).x, qb = 1.0 - texture2D(tDepth, uv - dir * float(i)).x;
          hit = max(hit, step(uEdge.z, (min(2.0 * q0 - qb, q0) - qf) / q0) * pow(max(0.0, 1.0 - (float(i) - 1.0) / wide), uBand));
        }
        float far = max(0.0, 1.0 - length(at - uAt) / uEdge.y);
        float inside = 1.0 - smoothstep(uWithin.x, uWithin.y, length(at - uMid));
        vec2 ox = vec2(uPixel.x * 2.0, 0.0), oy = vec2(0.0, uPixel.y * 2.0);
        vec3 r = placeOf(uv + ox) - at, l = at - placeOf(uv - ox), u = placeOf(uv + oy) - at, d = at - placeOf(uv - oy);
        vec3 n = normalize(cross(dot(r, r) < dot(l, l) ? r : l, dot(u, u) < dot(d, d) ? u : d));
        if (dot(n, uEye - at) < 0.0) n = -n;
        float toward = dot(n, normalize(uLight - at));
        float facing = uFace.z > 0.0 ? smoothstep(uFace.x, uFace.y, toward) : 1.0;
        vec3 seen = texture2D(tSeen, uv).rgb;
        float lum = dot(seen, vec3(0.3, 0.6, 0.1));
        float warm = 1.0 - smoothstep(0.06, 0.12, seen.r) * (1.0 - smoothstep(0.5, 0.65, seen.b / max(seen.r, 0.001)));
        float tall = smoothstep(uTall.x, uTall.y, tallAt(at));
        vec3 view = normalize(at - uEye), toL = uLight - at, across = normalize(cross(view, uUp));
        float turned = dot(n, normalize(mix(normalize(toL), across * clamp(dot(toL, across) / (uSwing.y * length(toL)), -1.0, 1.0), uSwing.x)));
        float rim = uEdge.x * hit * pow(far, uSkirt.y) * facing * (uShape.x + (1.0 - uShape.x) * clamp(lum * 6.0, 0.0, 1.0)) * mix(uTall.w, 1.0, tall);
        float face = uLift.x * smoothstep(uLift.y, uLift.z, turned) * pow(nearK, uLift.w) * (0.5 + 0.5 * far) * (1.0 - smoothstep(0.45, 0.8, lum)) * mix(uTall.z, 1.0, tall);
        return (rim + face) * inside * warm;
      }
      void main() {
        float own = lightAt(vUv), need = 0.0;
        if (uSkirt.x > 0.0) {
          vec3 w = vec3(0.3, 0.6, 0.1);
          float cl = dot(uColour, w), near8 = 0.0, near16 = 0.0;
          for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
            float reach = max(abs(float(i)), abs(float(j)));
            if (reach < 0.5) continue;
            vec2 q = vUv + vec2(float(i), float(j)) * uPixel;
            float base = max(0.0, dot(texture2D(tSeen, q).rgb, w)), rise = sqrt(base + lightAt(q) * cl) - sqrt(base);
            if (reach < 1.5) near8 += rise; else near16 += rise;
          }
          float t = max(near8 * 0.125 * uSkirt.x, near16 * 0.0625 * uSkirt.z);
          float seenHere = max(0.0, dot(texture2D(tSeen, vUv).rgb, w));
          need = (2.0 * t * sqrt(seenHere) + t * t) / cl * (1.0 + 1.5 * seenHere);
        }
        gl_FragColor = vec4(uColour * max(own, need) * (1.0 - smoothstep(0.85, 0.93, dot(texture2D(tSeen, vUv).rgb, vec3(0.3, 0.6, 0.1)))), 1.0);
        if (uShow.x > 0.0) { float h = tallAt(placeOf(vUv)); gl_FragColor = texture2D(tDepth, vUv).x >= 1.0 ? vec4(0.0) : vec4(step(uShow.x, h), step(uShow.y, h), step(uShow.z, h), 1.0) * 0.5; }
""" + s[j:]
rep("uShape: { value: new THREE.Vector2(1, 0) },", "uShape: { value: new THREE.Vector2(1, 0) }, uLift: { value: new THREE.Vector4(0, 0.1, 0.6, 1) }, uSkirt: { value: new THREE.Vector3(0, 1, 0) }, uSwing: { value: new THREE.Vector2(0, 0.03) }, uUp: { value: new THREE.Vector3(0, 0, 1) }, uTall: { value: new THREE.Vector4(0, 1, 1, 1) }, uShow: { value: new THREE.Vector3(0, 0, 0) },")
rep("    edgeMat.uniforms.uShape!.value.set(wayPart('XF')[5] ?? 1, wayPart('XF')[6] ?? 0)\n", "    edgeMat.uniforms.uShape!.value.set(wayPart('XF')[5] ?? 1, wayPart('XF')[6] ?? 0)\n    edgeMat.uniforms.uSkirt!.value.set(wayPart('XS')[0] ?? 0, wayPart('XS')[1] ?? 1, wayPart('XS')[2] ?? 0)\n    edgeMat.uniforms.uSwing!.value.set(wayPart('XW')[0] ?? 0, wayPart('XW')[1] ?? 0.03)\n    { const sT = wayPart('XT'), sD = wayPart('XD'), up = edgeMat.uniforms.uUp!.value as THREE.Vector3\n      object.localToWorld(up.set(0, 0, 1)).sub(edgeMat.uniforms.uMid!.value); up.divideScalar(up.lengthSq())\n      edgeMat.uniforms.uTall!.value.set(sT[0] ?? 0, sT[1] ?? 1, sT[2] ?? 1, sT[3] ?? 1); edgeMat.uniforms.uShow!.value.set(sD[0] ?? 0, sD[1] ?? 0, sD[2] ?? 0) }\n")
rep("edgeMat.uniforms.uWithin!.value.set(sX[6] ?? 1200, (sX[6] ?? 1200) + 200) }", "edgeMat.uniforms.uWithin!.value.set(sX[6] ?? 1200, (sX[6] ?? 1200) + 200); const sL = wayPart('XL'); edgeMat.uniforms.uLift!.value.set((sL[0] ?? 0) * (wayPart('XA').length > 0 ? (wayPart('XA')[age] ?? 0) : glows), sL[1] ?? 0.1, sL[2] ?? 0.6, sL[3] ?? 1) }")
rep("uniform float uT; uniform float uInner;", "uniform float uT; uniform float uInner; uniform float uTrail;")
rep("uT: { value: 0 }, uInner: { value: 0 } },", "uT: { value: 0 }, uInner: { value: 0 }, uTrail: { value: 0.16 } },")
rep("vec2 a = flown(v, max(0.0, uT - 0.16)),", "vec2 a = flown(v, max(0.0, uT - uTrail)),")
rep("float r = length(p), glow = exp(-2.4 * r * r) * (1.0 - smoothstep(0.6, 1.0, r));", "float r = length(p), glow = exp(-p.x * p.x / (uInner * uInner) - 2.4 * p.y * p.y) * (1.0 - smoothstep(0.6, 1.0, r));")
rep("footSparks.visible = sP.length > 1 && lands && age >= 1 && age <= 4", "footSparks.visible = sP.length > 1 && lands && age >= 1 && age <= 3 && 1 - (age - 1) * (sP[2] ?? 0.2) > 0")
rep("sparkMat.uniforms.uK!.value = sP[1]! * (1 - (age - 1) * (sP[2] ?? 0.2)); sparkMat.uniforms.uT!.value = age / 4; sparkMat.uniforms.uInner!.value = 0 }", "sparkMat.uniforms.uK!.value = sP[1]! * (1 - (age - 1) * (sP[2] ?? 0.2)); sparkMat.uniforms.uT!.value = age / 3; sparkMat.uniforms.uTrail!.value = sP[3] ?? 0.16; sparkMat.uniforms.uColour!.value.set(1 - 0.275 * (age - 1), 1 - 0.175 * (age - 1), 1); sparkMat.uniforms.uInner!.value = 0 }")
rep("sparkMat2.uniforms.uInner!.value = 1 }", "sparkMat2.uniforms.uInner!.value = sG[5] ?? 0.6 }")
rep("    chan.top.set(top[0]! + (ex - top[0]!) * down, top[1]! + (ey - top[1]!) * down, top[2]! + (ez - top[2]!) * down)\n", "    chan.top.set(top[0]! + (ex - top[0]!) * down, top[1]! + (ey - top[1]!) * down, top[2]! + (ez - top[2]!) * down)\n    if (key === 10 && (wayPart('PT')[2] ?? 0) > 0) { const on = path.fine[Math.round(down * (path.fine.length - 1))]!; chan.top.set(on[0]!, on[1]!, on[2]!) }\n")
rep("    const down = BEYOND.deck.patch[3], top = path.main[0]!\n", "    const down = key === 10 && wayPart('PT').length > 0 ? wayPart('PT')[0]! : BEYOND.deck.patch[3], top = path.main[0]!\n")
rep("uFlared: { value: 0 }", "uFlared: { value: 0 }, uPatchSoft: { value: 0 }")
rep("uniform float uFlared;", "uniform float uFlared; uniform float uPatchSoft;")
a = "(0.12 * pr + 0.88 * smoothstep(0.4, 0.5, pr * (0.5 + n))) * (0.45 + 0.75 * n), uFlared) * (0.3 + 0.7 * c);"
rep(a, "(0.12 * pr + 0.88 * smoothstep(0.4, 0.5, pr * (0.5 + n))) * (0.45 + 0.75 * n), uFlared) * (0.3 + 0.7 * c);\n          if (uPatchSoft > 0.0) { vec2 pv = q - uBoltAt.xy; float turnAt = atan(pv.y, pv.x), lobe = 1.0 + 0.38 * sin(2.0 * turnAt + 1.1) + 0.24 * sin(3.0 * turnAt + 0.4); float prL = exp(-dot(pv, pv) / (uBoltAt.z * uBoltAt.z * lobe * lobe)); float rag = mix(n, texture2D(uTex, uv * ${BEYOND.deck.lit[0].toFixed(2)} + 0.11).r, 0.5); patchLit = uBolt * uBoltAt.w * uDusk * uPatchSoft * prL * smoothstep(0.08, 0.5, prL * (0.35 + 1.3 * rag)) * (0.55 + 0.9 * rag) * (0.75 + 0.25 * c); }")
rep("    skyMat.uniforms.uFlared!.value = flared ? 1 : 0\n", "    skyMat.uniforms.uFlared!.value = flared ? 1 : 0\n    skyMat.uniforms.uPatchSoft!.value = !flared && called.n === 10 ? (wayPart('PT')[1] ?? 0) : 0\n")
rep("uCore: { value: new THREE.Vector2(0.4, 0.12) }, uSpikes: { value: 0 },", "uCore: { value: new THREE.Vector2(0.4, 0.12) }, uSplash: { value: 0 }, uSpikes: { value: 0 },")
rep("uniform vec2 uCore; uniform float uSpikes; uniform float uThin;", "uniform vec2 uCore; uniform float uSpikes; uniform float uThin; uniform float uSplash;")
rep("        gl_FragColor = vec4(uColour * uK * max(core, rays * uSpikes), 1.0);\n", "        if (uSplash > 0.0) { float turnAt = atan(p.y, p.x); core = 1.0 - smoothstep(0.3, 1.0, e / (0.62 + 0.2 * sin(2.0 * turnAt + 0.7) + 0.16 * sin(3.0 * turnAt + 2.1) + 0.1 * sin(5.0 * turnAt + 4.0))); rays = 0.0; }\n        gl_FragColor = vec4(uColour * uK * max(core, rays * uSpikes), 1.0);\n")
rep("      footBurst.visible = sC.length > 3 && lands && bolt.visible && glows > 0\n      if (footBurst.visible) { const half = first ? 1 : 0.5\n", "      const sCS = called.n === 10 ? wayPart('CS') : []\n      footBurst.visible = sC.length > 3 && lands && bolt.visible && glows > 0 && (sCS.length === 0 || age < sCS.length)\n      burstMat.uniforms.uSplash!.value = sCS.length > 0 ? 1 : 0\n      if (footBurst.visible) { const half = sCS.length > 0 ? sCS[age]! : first ? 1 : 0.5\n")
open(p,'w').write(s)

import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:120])
    s=s.replace(a,b)
def line_of(start):
    i=s.index(start); j=s.index('\n',i)
    return s[i:j]

# the FALL line and its note
old_note=line_of("      // The strike of FALL falls four frames after the cut")
old_line=line_of("      { cue: 'FALL', after: 4,")
new_note="      // The strike of FALL falls four frames after the cut to the boss's fall, far out on the ground left of a near column of smoke. taper: its width at the cloud and at its end, as shares of the bolt's width; forks: its branches' width, the same way. life: it dies while it burns: on each frame it is lit its brightness (glow) and its width (wide) as shares, and the frame from which its last branch is gone (lost); again: the same for the frames of its second flash; cloud: its light on the cloud begins at this share of the patch's strength and is whole at that one, so the lit patch has no hard rim; ball: the share of the landed flash it keeps. far: its own place and its own lights. ring, under: how far from the page's middle its foot stands and how deep under the page, in place of `rings` and `under`; lean: radians added to the trunk's turn once its place is found, so it leans the other way; room: the share of its flash the room's light takes. patch: the lit cloud's middle lies on the trunk this share of the way down, and the cloud is lit by a soft law, uneven round the middle and broken by the cloud's own texture, at this strength. dab: the small uneven dab of light where the foot goes down: px wide (of a picture `ref` high), strength, its two half axes as shares, px above the foot, and its size on each frame it is drawn. end: on the second flash the trunk fades out downward, gone at the first of these heights over the page and whole at the second, px. glow: on the second flash a soft glow in the smoke column: px wide, strength, where it stands from the foot (x, y, z, px), its half width across as a share. edge: the stroke's cold light on what stands before it, drawn from the picture's own depth on the stroke's first frames. on: its strength on each of them; rim: a band along each edge that stands against something farther, on the side toward the stroke: strength, breadth (px of a picture `ref` high), the least step in depth that counts as an edge (a share of the depth), how fast the band falls off inward (a power); lamp: the light stands this far above the foot, and the point faces are turned to this much higher still, px; reach: its light is gone this far from the lamp, px; fall: the power of that falloff; within: nothing farther than the first from the page's middle is lit, whole inside the second, px; facing: a face is lit from this cosine toward the lamp and wholly from that one; dim: the share of the rim that black keeps, whole on what has light of its own; near: things farther from the lens than this have a thinner band and less lift, px; tall, low: what stands lower than the first height takes these shares of the lift and of the rim, whole above the second height, px; swing: the lift is judged by a lamp swung this share toward the stroke's side of the picture, over this soft a step; lift: a light on whole faces turned to that side: strength, the cosines from which it begins and is whole, the power of its falloff with distance; spare: faces of this lightness and more take less of the lift and none from the second; skirt: the page's sharpening would draw a dark line beside each band, so the px beside one are lifted to cancel it: the share for the nearest ring of px, for the next, and how much more on pale ground; pale: px of this lightness and more take less of the edge light and none from the second, so his white is never washed out; warm: red px keep clear of it: from these two reds on, unless blue is this share of red and wholly from that one; colour: its colour."
new_line="      { cue: 'FALL', after: 4, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]], taper: [2.6, 2.3], forks: 1.5, life: { glow: [1, 0.7, 0.5], wide: [1, 0.8, 0.62], lost: 2, again: { glow: [1, 0.5], wide: [1, 0.6] }, cloud: [0.15, 0.7], ball: 0 }, far: { ring: 2500, under: -270, lean: Math.PI, room: 0, patch: [0.2, 0.5], dab: { wide: 110, gain: 3, core: [0.42, 0.3], up: 6, sizes: [1, 0.5] }, end: [0, 130], glow: { wide: 220, gain: 0.22, at: [-30, 0, 220], thin: 0.15 }, edge: { on: [1, 0.5, 0.25], rim: [1.1, 16, 0.03, 0.5], lamp: [400, 100], reach: 3600, fall: 1, within: [1500, 1300], facing: [-0.5, 0.1], dim: 0.35, near: 900, tall: [40, 120], low: [0.2, 0.6], swing: [0.8, 0.03], lift: [0.45, 0.15, 0.6, 1], spare: [0.45, 0.8], skirt: [1, 0.5, 1.5], pale: [0.85, 0.93], warm: [0.06, 0.12, 0.5, 0.65], colour: [0.6, 0.78, 1] } } },"
rep(old_note,new_note); rep(old_line,new_line)

# its own place
rep("  if (lens && !blind) {\n    const aim = b.aim[n % b.aim.length]!\n", "  if (lens && !blind) {\n    const own = b.at[n], lone = own && 'far' in own ? own.far : null\n    const aim = b.aim[n % b.aim.length]!\n")
rep("for (const r of b.rings) for (let i = 0; i < b.round; i++) {\n      const a = (i / b.round) * Math.PI * 2, at = { x: PAGE.w / 2 + Math.cos(a) * r, y: PAGE.h / 2 - Math.sin(a) * r, z: b.under, half: 0 }",
    "for (const r of lone ? [lone.ring] : b.rings) for (let i = 0; i < b.round; i++) {\n      const a = (i / b.round) * Math.PI * 2, at = { x: PAGE.w / 2 + Math.cos(a) * r, y: PAGE.h / 2 - Math.sin(a) * r, z: lone ? lone.under : b.under, half: 0 }")
rep("const lands = down && called.z === bo.under","const lands = down && called.z < 0")

# drawn once: the second drawing over the smoke is gone, the trunk's soft end takes its place in the shader
rep("uniform vec2 uSharp; uniform vec2 uThrough; varying float vU;","uniform vec2 uSharp; uniform vec2 uEnds; varying float vU;")
rep("vT = aSide.w * (uThrough.y > uThrough.x ? smoothstep(uThrough.x, uThrough.y, position.z) : 1.0); vW = aSide.y;","vT = aSide.w * (uEnds.y > uEnds.x ? smoothstep(uEnds.x, uEnds.y, position.z) : 1.0); vW = aSide.y;")
rep("uThrough: { value: new","uEnds: { value: new")
i=s.index("  const boltThrough = new THREE.Mesh(boltLine.geo, boltMat)\n"); j=s.index("boltThrough.onAfterRender"); j=s.index("\n",j)+1
s=s[:i]+s[j:]
rep("    const twice = bo.at[called.n], through = twice && 'through' in twice ? twice.through : null\n","")
i=s.index("    boltThrough.visible = behind"); j=s.index("    if (thru !== null) throughAt.set"); j=s.index("\n",j)+1
s=s[:i]+s[j:]

MESH = r'''  // The dab at the far stroke's foot and the glow in the smoke on its second flash: one point each, its shape given in px of its own square.
  const dabStuff = (shape: string): THREE.ShaderMaterial => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: 1 }, uColour: { value: v3(BEYOND.bolt.colour) }, uShape: { value: new THREE.Vector2(1, 1) } },
    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uWide * uPx; }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec3 uColour; uniform vec2 uShape;
      void main() {
        vec2 p = (gl_PointCoord - 0.5) * 2.0;
        p.y = -p.y;
        ${shape}
        gl_FragColor = vec4(uColour * uK * lit, 1.0);
      }`
  })
  const dabMat = dabStuff('float turnAt = atan(p.y, p.x), lit = 1.0 - smoothstep(0.3, 1.0, length(p / uShape) / (0.62 + 0.2 * sin(2.0 * turnAt + 0.7) + 0.16 * sin(3.0 * turnAt + 2.1) + 0.1 * sin(5.0 * turnAt + 4.0)));')
  const glowMat = dabStuff('float r = length(p), lit = exp(-p.x * p.x / (uShape.x * uShape.x) - 2.4 * p.y * p.y) * (1.0 - smoothstep(0.6, 1.0, r));')
  const footDab = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)), dabMat)
  const smokeGlow = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)), glowMat)
  for (const m of [footDab, smokeGlow]) {
    m.frustumCulled = false
    m.renderOrder = m.userData.order = BEYOND.bolt.behind[1]
    m.visible = false
    m.onBeforeRender = (renderer): void => { m.material.uniforms.uPx!.value = px(renderer) }
  }
  // The far stroke's light on what stands before it. It is found in the picture's own depth: while it is shown, and only then, the scene is drawn once more into a picture of its own for its depth and its colours.
  const edgeTarget = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, stencilBuffer: true })
  edgeTarget.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedInt248Type)
  edgeTarget.depthTexture.format = THREE.DepthStencilFormat
  edgeTarget.depthTexture.minFilter = edgeTarget.depthTexture.magFilter = THREE.NearestFilter
  const edgeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { tDepth: { value: edgeTarget.depthTexture }, tSeen: { value: edgeTarget.texture }, uPixel: { value: new THREE.Vector2(1, 1) }, uUnproj: { value: new THREE.Matrix4() }, uAt: { value: new THREE.Vector3() }, uAtUv: { value: new THREE.Vector2() }, uMid: { value: new THREE.Vector3() }, uEye: { value: new THREE.Vector3() }, uLight: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3(0, 0, 1) },
      uEdge: { value: new THREE.Vector3() }, uWithin: { value: new THREE.Vector2() }, uWideE: { value: 1 }, uBand: { value: 1 }, uShape: { value: new THREE.Vector2() }, uFace: { value: new THREE.Vector2() }, uLift: { value: new THREE.Vector4() }, uSpare: { value: new THREE.Vector2() }, uSkirt: { value: new THREE.Vector4() }, uSwing: { value: new THREE.Vector2() }, uTall: { value: new THREE.Vector4() }, uPale: { value: new THREE.Vector2() }, uWarm: { value: new THREE.Vector4() }, uColour: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDepth; uniform sampler2D tSeen; uniform vec2 uPixel; uniform mat4 uUnproj; uniform vec3 uAt; uniform vec2 uAtUv; uniform vec3 uMid; uniform vec3 uEye; uniform vec3 uLight; uniform vec3 uUp;
      uniform vec3 uEdge; uniform vec2 uWithin; uniform float uWideE; uniform float uBand; uniform vec2 uShape; uniform vec2 uFace; uniform vec4 uLift; uniform vec2 uSpare; uniform vec4 uSkirt; uniform vec2 uSwing; uniform vec4 uTall; uniform vec2 uPale; uniform vec4 uWarm; uniform vec3 uColour;
      varying vec2 vUv;
      vec3 placeOf(vec2 uv) { float d = texture2D(tDepth, uv).x; vec4 w = uUnproj * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return w.xyz / w.w; }
      float lightAt(vec2 uv) {
        float d0 = texture2D(tDepth, uv).x;
        if (d0 >= 1.0) return 0.0;
        vec2 dir = normalize((uAtUv - uv) / uPixel) * uPixel;
        vec3 at = placeOf(uv);
        float nearK = clamp(uShape.y / length(at - uEye), 0.2, 1.0);
        float wide = uWideE * nearK;
        float q0 = 1.0 - d0, hit = 0.0;
        for (int i = 1; i <= 40; i++) {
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
        float facing = smoothstep(uFace.x, uFace.y, dot(n, normalize(uLight - at)));
        vec3 seen = texture2D(tSeen, uv).rgb;
        float lum = dot(seen, vec3(0.3, 0.6, 0.1));
        float warm = 1.0 - smoothstep(uWarm.x, uWarm.y, seen.r) * (1.0 - smoothstep(uWarm.z, uWarm.w, seen.b / max(seen.r, 0.001)));
        float tall = smoothstep(uTall.x, uTall.y, dot(at - uMid, uUp));
        vec3 view = normalize(at - uEye), toL = uLight - at, across = normalize(cross(view, uUp));
        float turned = dot(n, normalize(mix(normalize(toL), across * clamp(dot(toL, across) / (uSwing.y * length(toL)), -1.0, 1.0), uSwing.x)));
        float rim = uEdge.x * hit * pow(far, uSkirt.y) * facing * (uShape.x + (1.0 - uShape.x) * clamp(lum * 6.0, 0.0, 1.0)) * mix(uTall.w, 1.0, tall);
        float face = uLift.x * smoothstep(uLift.y, uLift.z, turned) * pow(nearK, uLift.w) * (0.5 + 0.5 * far) * (1.0 - smoothstep(uSpare.x, uSpare.y, lum)) * mix(uTall.z, 1.0, tall);
        return (rim + face) * inside * warm;
      }
      void main() {
        vec3 w = vec3(0.3, 0.6, 0.1);
        float own = lightAt(vUv), cl = dot(uColour, w), near8 = 0.0, near16 = 0.0;
        for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
          float reach = max(abs(float(i)), abs(float(j)));
          if (reach < 0.5) continue;
          vec2 q = vUv + vec2(float(i), float(j)) * uPixel;
          float base = max(0.0, dot(texture2D(tSeen, q).rgb, w)), rise = sqrt(base + lightAt(q) * cl) - sqrt(base);
          if (reach < 1.5) near8 += rise; else near16 += rise;
        }
        float t = max(near8 * 0.125 * uSkirt.x, near16 * 0.0625 * uSkirt.z);
        float seenHere = max(0.0, dot(texture2D(tSeen, vUv).rgb, w));
        float need = (2.0 * t * sqrt(seenHere) + t * t) / cl * (1.0 + uSkirt.w * seenHere);
        gl_FragColor = vec4(uColour * max(own, need) * (1.0 - smoothstep(uPale.x, uPale.y, seenHere)), 1.0);
      }`
  })
  const edge = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), edgeMat)
  edge.frustumCulled = false
  edge.renderOrder = edge.userData.order = BEYOND.bolt.behind[1]
  edge.visible = false
  const edgeAt = new THREE.Vector3(), edgeLamp = new THREE.Vector3(), edgeSeen = new THREE.Vector3(), edgeNow = { wide: 0 }
  let peeking = false
  edge.onBeforeRender = (renderer, scene, camera): void => {
    if (peeking) return
    const was = renderer.getRenderTarget(), u = edgeMat.uniforms
    u.uWideE!.value = edgeNow.wide * px(renderer)
    if (edgeTarget.width !== size.x || edgeTarget.height !== size.y) edgeTarget.setSize(size.x, size.y)
    const keep = { auto: renderer.shadowMap.autoUpdate, need: renderer.shadowMap.needsUpdate, info: { ...renderer.info.render } }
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
    u.uPixel!.value.set(1 / size.x, 1 / size.y)
    u.uUnproj!.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
    object.localToWorld(u.uAt!.value.copy(edgeAt))
    object.localToWorld(u.uMid!.value.set(0, 0, 0))
    object.localToWorld(u.uLight!.value.copy(edgeLamp))
    object.localToWorld(u.uUp!.value.set(0, 0, 1)).sub(u.uMid!.value)
    u.uUp!.value.divideScalar(u.uUp!.value.lengthSq())
    u.uEye!.value.setFromMatrixPosition(camera.matrixWorld)
    edgeSeen.copy(u.uAt!.value).project(camera)
    u.uAtUv!.value.set(edgeSeen.x * 0.5 + 0.5, edgeSeen.y * 0.5 + 0.5)
  }
'''
a="  answer.onBeforeRender = (renderer): void => { answerMat.uniforms.uPx!.value = px(renderer) }\n"
rep(a,a+MESH)
rep("cone, lit, splash, bolt, boltThrough, answer,","cone, lit, splash, edge, bolt, footDab, smokeGlow, answer,")

# the strike's own path: the lit cloud's middle rides the trunk
rep("    const b = BEYOND.bolt, path = channelOf(key, ex, ey, ez, turn, high)\n    chan.on = true\n","    const b = BEYOND.bolt, path = channelOf(key, ex, ey, ez, turn, high), own = b.at[key], lone = own && 'far' in own ? own.far : null\n    chan.on = true\n")
rep("    const down = BEYOND.deck.patch[3], top = path.main[0]!\n    chan.top.set(top[0]! + (ex - top[0]!) * down, top[1]! + (ey - top[1]!) * down, top[2]! + (ez - top[2]!) * down)\n",
    "    const down = lone ? lone.patch[0] : BEYOND.deck.patch[3], top = path.main[0]!\n    const mid = lone ? path.fine[Math.round(down * (path.fine.length - 1))]! : [top[0]! + (ex - top[0]!) * down, top[1]! + (ey - top[1]!) * down, top[2]! + (ez - top[2]!) * down]\n    chan.top.set(mid[0]!, mid[1]!, mid[2]!)\n")
rep("    const own = b.at[key], taper = own && 'taper' in own ? own.taper : [1, 1], last","    const taper = own && 'taper' in own ? own.taper : [1, 1], last")

# the soft law of the lit cloud
rep("uFlared: { value: 0 }", "uFlared: { value: 0 }, uPatchSoft: { value: 0 }")
rep("uniform float uFlared;", "uniform float uFlared; uniform float uPatchSoft;")
a = "(0.12 * pr + 0.88 * smoothstep(0.4, 0.5, pr * (0.5 + n))) * (0.45 + 0.75 * n), uFlared) * (0.3 + 0.7 * c);"
rep(a, a+"\n          if (uPatchSoft > 0.0) { vec2 pv = q - uBoltAt.xy; float turnAt = atan(pv.y, pv.x), lobe = 1.0 + 0.38 * sin(2.0 * turnAt + 1.1) + 0.24 * sin(3.0 * turnAt + 0.4); float prL = exp(-dot(pv, pv) / (uBoltAt.z * uBoltAt.z * lobe * lobe)); float rag = mix(n, texture2D(uTex, uv * ${BEYOND.deck.lit[0].toFixed(2)} + 0.11).r, 0.5); patchLit = uBolt * uBoltAt.w * uDusk * uPatchSoft * prL * smoothstep(0.08, 0.5, prL * (0.35 + 1.3 * rag)) * (0.55 + 0.9 * rag) * (0.75 + 0.25 * c); }")

# pose
rep("    const called = boltOf(frame, view), hit = flashOf(view)\n","    const called = boltOf(frame, view), hit = flashOf(view)\n    const fallen = BEYOND.bolt.at[called.n], lone = fallen && 'far' in fallen ? fallen.far : null\n")
rep("(beside ? BEYOND.bolt.near.room : BEYOND.deck.wide) : 1))","(beside ? BEYOND.bolt.near.room : BEYOND.deck.wide) : 1) * (lone ? lone.room : 1))")
rep("      if (down) strike(called.n, fx, fy, called.z, called.turn, called.high,","      if (down) strike(called.n, fx, fy, called.z, called.turn + (lone ? lone.lean : 0), called.high,")
rep("    skyMat.uniforms.uFlared!.value = flared ? 1 : 0\n", "    skyMat.uniforms.uFlared!.value = flared ? 1 : 0\n    skyMat.uniforms.uPatchSoft!.value = !flared && lone ? lone.patch[1] : 0\n")
a="      answerMat.uniforms.uK!.value = back[1]!\n    }\n"
rep(a,a+"""    footDab.visible = smokeGlow.visible = edge.visible = false
    boltMat.uniforms.uEnds!.value.set(1, 0)
    if (frame !== null && lone && lands && bolt.visible && glows > 0) {
      const dab = lone.dab, glow = lone.glow, e = lone.edge, u = edgeMat.uniforms
      footDab.visible = age < dab.sizes.length
      if (footDab.visible) {
        footDab.position.set(fx, fy, called.z + dab.up)
        dabMat.uniforms.uWide!.value = dab.wide * dab.sizes[age]!
        dabMat.uniforms.uK!.value = dab.gain * glows
        dabMat.uniforms.uShape!.value.set(dab.core[0], dab.core[1])
      }
      smokeGlow.visible = age >= bo.again[0]
      if (smokeGlow.visible) {
        smokeGlow.position.set(fx + glow.at[0], fy + glow.at[1], called.z + glow.at[2])
        glowMat.uniforms.uWide!.value = glow.wide
        glowMat.uniforms.uK!.value = glow.gain * glows
        glowMat.uniforms.uShape!.value.set(glow.thin, 1)
        boltMat.uniforms.uEnds!.value.set(lone.end[0], lone.end[1])
      }
      edge.visible = age < e.on.length
      if (edge.visible) {
        edgeAt.set(fx, fy, called.z + e.lamp[0])
        edgeLamp.set(fx, fy, called.z + e.lamp[0] + e.lamp[1])
        edgeNow.wide = e.rim[1]
        u.uEdge!.value.set(e.rim[0] * e.on[age]!, e.reach, e.rim[2])
        u.uBand!.value = e.rim[3]
        u.uWithin!.value.set(e.within[1], e.within[0])
        u.uFace!.value.set(e.facing[0], e.facing[1])
        u.uShape!.value.set(e.dim, e.near)
        u.uTall!.value.set(e.tall[0], e.tall[1], e.low[0], e.low[1])
        u.uSwing!.value.set(e.swing[0], e.swing[1])
        u.uLift!.value.set(e.lift[0] * e.on[age]!, e.lift[1], e.lift[2], e.lift[3])
        u.uSpare!.value.set(e.spare[0], e.spare[1])
        u.uSkirt!.value.set(e.skirt[0], e.fall, e.skirt[1], e.skirt[2])
        u.uPale!.value.set(e.pale[0], e.pale[1])
        u.uWarm!.value.set(e.warm[0], e.warm[1], e.warm[2], e.warm[3])
        u.uColour!.value.set(e.colour[0], e.colour[1], e.colour[2])
      }
    }
""")
open(p,'w').write(s)

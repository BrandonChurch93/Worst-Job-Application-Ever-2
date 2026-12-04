import sys
p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
extra=sys.argv[1]
def rep(a,b):
    global s
    assert s.count(a)==1, a[:70]
    s=s.replace(a,b)
rep("      { cue: 'FALL', after: 0, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]] },","      { cue: 'FALL', after: 0, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]], %s },"%extra)
rep("  if (body) for (let i = 0; i < s.boss[2]; i++) for (const z of [0, s.boss[1] / 2, s.boss[1]]) {\n    const turn = (i / s.boss[2]) * Math.PI * 2, q = lens(view.boss.x + Math.cos(turn) * s.boss[0], view.boss.y + Math.sin(turn) * s.boss[0], z)",
    "  const own = n < b.at.length ? (b.at[n] as { body?: readonly number[] }).body : undefined, ring = own ?? s.boss\n  if (body) for (let i = 0; i < s.boss[2]; i++) for (const z of [0, ring[1]! / 2, ring[1]!]) {\n    const turn = (i / s.boss[2]) * Math.PI * 2, q = lens(view.boss.x + Math.cos(turn) * ring[0]!, view.boss.y + Math.sin(turn) * ring[0]!, z)")
rep("    const aim = b.aim[n % b.aim.length]!\n","    const aim = (b.at[n] as { aim?: number } | undefined)?.aim ?? b.aim[n % b.aim.length]!\n")
rep("    const sharpAt = bolt.visible && down && glows > 0 && frame !== null ? ","    const sharpAt = bolt.visible && down && glows > 0 && frame !== null && !(bo.at[called.n] as { soft?: boolean } | undefined)?.soft ? ")
rep("  const turn = Math.atan2(fy - (PAGE.h / 2 - lens.eye[1]), fx - (lens.eye[0] - PAGE.w / 2)) + Math.PI / 2\n","  const turn = Math.atan2(fy - (PAGE.h / 2 - lens.eye[1]), fx - (lens.eye[0] - PAGE.w / 2)) + Math.PI / 2 + ((b.at[n] as { flip?: boolean } | undefined)?.flip ? Math.PI : 0)\n")
# the way of one strike
rep("export function channelOf(key: number, ex: number, ey: number, ez: number, turn: number, high: number): {","export function channelOf(key: number, ex: number, ey: number, ez: number, turn: number, high: number, stroke = 0): {")
rep("  const b = BEYOND.bolt, r = (salt: number, i: number): number => rnd(b.seed, salt, key * 64 + i)\n","  const b = BEYOND.bolt, r = (salt: number, i: number): number => rnd(b.seed + stroke, salt, key * 64 + i)\n  const way = (b.at[key] as { way?: { pieces: readonly number[]; bend: readonly number[] } } | undefined)?.way, pieces = way?.pieces ?? b.pieces, bends = way?.bend ?? b.bend\n")
rep("  const n = b.pieces[0] + Math.floor(r(920, 0) * (b.pieces[1] - b.pieces[0] + 1))","  const n = pieces[0]! + Math.floor(r(920, 0) * (pieces[1]! - pieces[0]! + 1))")
rep("side * Math.tan(b.bend[0] + (b.bend[1] - b.bend[0]) * r(925, i))","side * Math.tan(bends[0]! + (bends[1]! - bends[0]!) * r(925, i))")
rep("  const path = channelOf(n, fx, fy, at.z, turn, lo)\n  for (const line of [path.main, ...path.forks])","  const second = (b.at[n] as { way?: { second?: number } } | undefined)?.way?.second ?? 0\n  const path = channelOf(n, fx, fy, at.z, turn, lo), next = second ? channelOf(n, fx, fy, at.z, turn, lo, second) : null\n  for (const line of [path.main, ...path.forks, ...(next ? [next.main, ...next.forks] : [])])")
rep("  const strike = (key: number, ex: number, ey: number, ez: number, turn: number, high: number): void => {\n    const b = BEYOND.bolt, path = channelOf(key, ex, ey, ez, turn, high)","  const strike = (key: number, ex: number, ey: number, ez: number, turn: number, high: number, stroke = 0): void => {\n    const b = BEYOND.bolt, path = channelOf(key, ex, ey, ez, turn, high, stroke)")
rep("      if (down) strike(called.n, fx, fy, called.z, called.turn, called.high)","      if (down) strike(called.n, fx, fy, called.z, called.turn, called.high, age >= bo.again[0] ? ((bo.at[called.n] as { way?: { second?: number } } | undefined)?.way?.second ?? 0) : 0)")
rep("    const glows = age < bo.full ? 1 :","    const glows = age < bo.full ? ((bo.at[called.n] as { beat?: readonly number[] } | undefined)?.beat?.[age] ?? 1) :")
# the foot
rep("    uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: 1 }, uColour: { value: v3(BEYOND.bolt.colour) } },\n    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uWide * uPx; }`,\n    fragmentShader: /* glsl */ `\n      uniform float uK; uniform vec3 uColour; uniform float uWide; uniform float uPx;",
    "    uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: 1 }, uColour: { value: v3(BEYOND.bolt.colour) }, uThrown: { value: 0 } },\n    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uWide * uPx; }`,\n    fragmentShader: /* glsl */ `\n      uniform float uK; uniform vec3 uColour; uniform float uWide; uniform float uPx; uniform float uThrown;")
rep("        gl_FragColor = vec4(uColour * uK * (core + 0.45 * ring + 0.7 * ray), 1.0);\n      }`\n  })\n  const answer =","        if (uThrown > 0.0) { ring = 0.0; ray *= step(uThrown * reach * ${BEYOND.bolt.thrown[0].toFixed(2)}, r) * step(r, uThrown * reach) * ${BEYOND.bolt.thrown[1].toFixed(2)}; }\n        gl_FragColor = vec4(uColour * uK * (core + 0.45 * ring + 0.7 * ray), 1.0);\n      }`\n  })\n  const answer =")
rep("    struck: [4, 0.22, 0.4, 13, 0.11, 0.35, 0.3],\n","    struck: [4, 0.22, 0.4, 13, 0.11, 0.35, 0.3], thrown: [0.55, 1.6],\n")
rep("      answerMat.uniforms.uK!.value = back[1]!\n","      answerMat.uniforms.uK!.value = back[1]!\n      answerMat.uniforms.uThrown!.value = (back as readonly number[])[4] ? clamp((age + 1) / back[2]!) : 0\n")
rep("    flareMat.uniforms.uWide!.value = lands ? bo.landed[0] :","    const blob = (bo.at[called.n] as { blob?: readonly number[] } | undefined)?.blob ?? [1, 1]\n    flareMat.uniforms.uWide!.value = lands ? bo.landed[0] * blob[0]! :")
rep("    flareMat.uniforms.uK!.value = lands ? bo.landed[1] * glows :","    flareMat.uniforms.uK!.value = lands ? bo.landed[1] * blob[1]! * glows :")
# the light on the world
rep("  object.add(rim, rim.target)\n","  object.add(rim, rim.target)\n  const footLight = new THREE.PointLight(new THREE.Color(...ROOM.rim.colour), 0, 0, 2)\n  footLight.visible = false\n  footLight.castShadow = false\n  object.add(footLight)\n")
rep("    const rimK = roomRimNow(), lash = beside ? flash.k : 0\n    rim.visible = rimK > 0 || lash > 0\n    if (rim.visible && lash > 0) {\n      const far = Math.hypot(flash.x - view.arrow.x, flash.y - view.arrow.y) || 1\n      const from = { x: ((flash.x - view.arrow.x) / far) * Math.cos(BEYOND.bolt.near.high), y: ((view.arrow.y - flash.y) / far) * Math.cos(BEYOND.bolt.near.high) }\n      rim.intensity = lash * BEYOND.bolt.near.rim\n      object.worldToLocal(rim.target.position.set(0, 0, 0))\n      object.worldToLocal(rim.position.set(from.x, from.y, Math.sin(BEYOND.bolt.near.high)).multiplyScalar(1000))",
"""    const thrownOn = (bo.at[called.n] as { lash?: readonly number[] } | undefined)?.lash, farLash = thrownOn && bolt.visible && down ? glows * thrownOn[0]! : 0
    const rimK = roomRimNow(), lash = beside ? flash.k : 0
    footLight.visible = farLash > 0 && thrownOn![2]! > 0
    if (footLight.visible) {
      footLight.intensity = glows * thrownOn![2]!
      footLight.position.set(fx, fy, thrownOn![3]!)
    }
    rim.visible = rimK > 0 || lash > 0 || farLash > 0
    if (rim.visible && (lash > 0 || farLash > 0)) {
      const on = lash > 0 ? view.arrow : view.boss, lifted = lash > 0 ? BEYOND.bolt.near.high : thrownOn![1]!
      const far = Math.hypot(flash.x - on.x, flash.y - on.y) || 1
      const from = { x: ((flash.x - on.x) / far) * Math.cos(lifted), y: ((on.y - flash.y) / far) * Math.cos(lifted) }
      rim.intensity = lash > 0 ? lash * BEYOND.bolt.near.rim : farLash
      object.worldToLocal(rim.target.position.set(0, 0, 0))
      object.worldToLocal(rim.position.set(from.x, from.y, Math.sin(lifted)).multiplyScalar(1000))""")
open(p,'w').write(s); print('bolt4 applied')

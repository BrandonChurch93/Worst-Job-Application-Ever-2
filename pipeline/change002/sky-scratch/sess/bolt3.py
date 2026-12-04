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
rep("    uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: 1 }, uColour: { value: v3(BEYOND.bolt.colour) } },\n    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uWide * uPx; }`,\n    fragmentShader: /* glsl */ `\n      uniform float uK; uniform vec3 uColour; uniform float uWide; uniform float uPx;",
    "    uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: 1 }, uColour: { value: v3(BEYOND.bolt.colour) }, uThrown: { value: 0 } },\n    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uWide * uPx; }`,\n    fragmentShader: /* glsl */ `\n      uniform float uK; uniform vec3 uColour; uniform float uWide; uniform float uPx; uniform float uThrown;")
rep("        gl_FragColor = vec4(uColour * uK * (core + 0.45 * ring + 0.7 * ray), 1.0);\n      }`\n  })\n  const answer =","        if (uThrown > 0.0) { ring = 0.0; ray *= step(uThrown * reach * ${BEYOND.bolt.thrown[0].toFixed(2)}, r) * step(r, uThrown * reach) * ${BEYOND.bolt.thrown[1].toFixed(2)}; }\n        gl_FragColor = vec4(uColour * uK * (core + 0.45 * ring + 0.7 * ray), 1.0);\n      }`\n  })\n  const answer =")
rep("    struck: [4, 0.22, 0.4, 13, 0.11, 0.35, 0.3],\n","    struck: [4, 0.22, 0.4, 13, 0.11, 0.35, 0.3], thrown: [0.6, 1.6],\n")
rep("      answerMat.uniforms.uK!.value = back[1]!\n","      answerMat.uniforms.uK!.value = back[1]!\n      answerMat.uniforms.uThrown!.value = back[4] ? clamp((age + 1) / back[2]!) : 0\n")
rep("    setRoomStroke(flash.k * (low > BEYOND.bolt.low ? (beside ? BEYOND.bolt.near.room : BEYOND.deck.wide) : 1))","    setRoomStroke(flash.k * (low > BEYOND.bolt.low ? (beside ? BEYOND.bolt.near.room : ((BEYOND.bolt.at[called.n] as { room?: number } | undefined)?.room ?? BEYOND.deck.wide)) : 1))")
open(p,'w').write(s); print('bolt3 applied',extra)

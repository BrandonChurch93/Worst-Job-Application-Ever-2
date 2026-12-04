p='src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, (s.count(a), a[:80])
    s=s.replace(a,b)
i=s.index("const JACKPOT = {"); j=s.index("const HQ = table.models.find")
s=s[:i]+'''const JACKPOT = {
  steps: 6, floors: 4, after: 2, bay: 31 / BALL, inset: 6 / BALL, roofDown: 6 / BALL,
  lobby: { burst: 12, flow: 0.3, way: { x: 0, y: 0.075, z: 0.012 }, up: 0.5, spread: 0.28 },
  floor: { burst: 26, flow: 0.3, way: { x: 0, y: 0.08, z: 0.02 }, up: 0.45, spread: 0.3 },
  // The roof: its burst is the largest thing the pay-out does, to every side and high; then it pours down the table, the way he is thrown.
  roof: { burst: 90, up: 1.9, spread: 1.15, wide: 1.6, flash: 2.6, flow: 3.5, way: { x: 0, y: 0.15, z: 0.1 }, flowUp: 0.8, flowSpread: 0.45 },
  // The gold that stands in a floor's windows as it pays: full on the pay's own frames, then held lower while the floor goes on paying.
  glare: { full: 4, fall: 8, held: 0.4 }
}
'''+s[j:]
i=s.index("  const L = JACKPOT.lobby, F = JACKPOT.floor, R = JACKPOT.roof"); j=s.index("// ---------------------------------------------------------------------------------------------------------------------------------------------------\n// GOLD LIGHT")
s=s[:i]+'''  const L = JACKPOT.lobby, F = JACKPOT.floor, R = JACKPOT.roof, G = JACKPOT.glare
  coins(out, { id: 500, at: { x: mid, y: front, z: ground + DOORS.h * 0.5 }, age: pay(0), count: L.burst, flow: L.flow, up: L.up, way: L.way, spread: L.spread, wide: DOORS.w * 0.8, high: DOORS.h * 0.5, floor: ground, stay: true, ball: a.ball })
  for (let k = 1; k <= JACKPOT.floors; k++) {
    const at = { x: mid, y: front, z: ground + glass0 + (k - 0.5) * fh }
    const t = pay(k)
    coins(out, { id: 500 + k, at, age: t, count: F.burst, flow: F.flow, up: F.up, way: F.way, spread: F.spread, wide, bays, high: fh * 0.5, floor: ground, stay: true, ball: a.ball })
    // The gold in that floor's windows: the coins come out of it.
    if (t >= 0) out.push(mark(`band.${k}`, at, [t < G.full ? 1 : Math.max(G.held, 1 - ((1 - G.held) * (t - G.full)) / G.fall), wide * BALL, fh * BALL, bays, k]))
  }
  const top = { x: mid, y: y + h * 0.62, z: ground + HQ.h }
  const t = a.n - hqLitAt(JACKPOT.steps - 1)
  coins(out, { id: 500 + JACKPOT.steps - 1, at: top, age: t, count: R.burst, up: R.up, spread: R.spread, wide: R.wide, floor: ground, stay: true, ball: a.ball })
  coins(out, { id: 500 + JACKPOT.steps, at: top, age: t, count: 0, flow: R.flow, up: R.flowUp, way: R.way, spread: R.flowSpread, wide: R.wide, floor: ground, stay: true, ball: a.ball })
  flash(out, { at: { x: top.x, y: top.y, z: top.z - 0.5 }, age: t, gold: true, ball: a.ball, size: R.flash })
}

'''+s[j:]
rep("export function flash(out: DrawList, a: { at: Place; age: number; gold?: boolean; ball?: Place }): void {","export function flash(out: DrawList, a: { at: Place; age: number; gold?: boolean; ball?: Place; size?: number }): void {")
rep("[a.age, a.gold ? 1 : 0, ...heroOf(at, a.ball)]))","[a.age, a.gold ? 1 : 0, ...heroOf(at, a.ball), a.size ?? 1]))")
rep(" *  on the frame. The flash is open where he is: at the blow's place without `ball`, where his ball is with it. */"," *  on the frame; `size`: against the plain flash (1). The flash is open where he is: at the blow's place without `ball`, where his ball is with it. */")
rep("uniforms: { uAge: { value: 0 }, uGold: { value: 0 }, uHero: { value: new THREE.Vector3() } },","uniforms: { uAge: { value: 0 }, uGold: { value: 0 }, uHero: { value: new THREE.Vector3() }, uSize: { value: 1 } },")
rep("uniform vec3 uHero;\nvarying vec2 vUv;\nvarying vec2 vHero;\nvoid main() {","uniform vec3 uHero;\nuniform float uSize;\nvarying vec2 vUv;\nvarying vec2 vHero;\nvoid main() {")
rep("  vHero = (h.xy * (c.z / h.z) - c.xy) / ${(FLASH.size * BALL).toFixed(1)};\n  gl_Position = projectionMatrix * vec4(c.xyz + vec3(position.xy * ${(FLASH.size * BALL).toFixed(1)}, 0.0), 1.0);",
    "  vHero = (h.xy * (c.z / h.z) - c.xy) / (uSize * ${(FLASH.size * BALL).toFixed(1)});\n  gl_Position = projectionMatrix * vec4(c.xyz + vec3(position.xy * uSize * ${(FLASH.size * BALL).toFixed(1)}, 0.0), 1.0);")
rep("uniform float uAge;\nuniform float uGold;\nvarying vec2 vUv;\nvarying vec2 vHero;","uniform float uAge;\nuniform float uGold;\nuniform float uSize;\nvarying vec2 vUv;\nvarying vec2 vHero;")
rep("length(vUv - vHero));","length(vUv - vHero) * uSize);")
rep("      ;(u.uHero!.value as THREE.Vector3).set(v[2] ?? 0, v[3] ?? 0, (v[5] ?? 0) > 0 ? (v[4] ?? 0) : 0)\n","      ;(u.uHero!.value as THREE.Vector3).set(v[2] ?? 0, v[3] ?? 0, (v[5] ?? 0) > 0 ? (v[4] ?? 0) : 0)\n      u.uSize!.value = v[6] ?? 1\n")
rep("power: FLASH.power * die * die, reach: FLASH.reach * BALL })","power: FLASH.power * die * die * (v[6] ?? 1), reach: FLASH.reach * BALL * (v[6] ?? 1) })")
rep("// The flash: one sheet that faces the lens. A burst round the blow",'''// The gold in a floor's windows: a sheet standing on the glass, a pane to every window and two panes high, each pane flickering on its own.
function bandObject(): THREE.Object3D {
  return quiet(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 }, uTime: { value: 0 }, uBox: { value: new THREE.Vector3(BALL, BALL, 1) }, uSeed: { value: 0 } },
    vertexShader: /* glsl */ `
uniform vec3 uBox;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * uBox.x, -1.5, position.y * uBox.y, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float uK;
uniform float uTime;
uniform vec3 uBox;
uniform float uSeed;
varying vec2 vUv;
${NOISE}
void main() {
  vec2 cell = vec2(vUv.x * uBox.z, vUv.y * 2.0);
  vec2 f = fract(cell);
  float pane = smoothstep(0.0, 0.14, f.x) * smoothstep(0.0, 0.14, 1.0 - f.x) * smoothstep(0.0, 0.1, f.y) * smoothstep(0.0, 0.1, 1.0 - f.y);
  float own = 0.62 + 0.38 * noise(vec2(floor(cell.x) * 3.7 + floor(cell.y) * 11.3 + uSeed * 5.1, uTime * 14.0));
  float l = pane * own * uK;
  gl_FragColor = vec4(vec3(1.15, 0.78, 0.26) * l, 0.34 * l);
}`,
    ...LIGHT
  })), 7)
}

// The flash: one sheet that faces the lens. A burst round the blow''')
rep("    if (kind === 'gold' || kind === 'flash') return kind\n","    if (kind === 'gold' || kind === 'flash' || kind === 'band') return kind\n")
rep("kind === 'gold' ? goldObject() : flashObject()","kind === 'gold' ? goldObject() : kind === 'band' ? bandObject() : flashObject()")
rep("    } else if (kind === 'flash') {",'''    } else if (kind === 'band') {
      const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms
      u.uK!.value = v[0] ?? 0
      u.uTime!.value = ctx.time
      ;(u.uBox!.value as THREE.Vector3).set(v[1] ?? BALL, v[2] ?? BALL, Math.max(1, v[3] ?? 1))
      u.uSeed!.value = v[4] ?? 0
      // The floor's own light on what stands before it.
      ctx.light({ x: s.x, y: s.y + BAND.before * BALL, z: s.z0, colour: GOLD.colour, power: BAND.power * (v[0] ?? 0), reach: BAND.reach * BALL })
    } else if (kind === 'flash') {''')
rep("const FLASH = {","// The gold in a floor's windows: the true light it throws (power, reach in balls, how far before the glass it stands).\nconst BAND = { power: 1.6, reach: 3.2, before: 0.5 }\nconst FLASH = {")
rep("{ on: breakCoilLip, count: 30, size: [0.07, 0.2], wide: 0.7, high: 0.5, life: 30, take: 0.75, scatter: 0.09 }","{ on: breakCoilLip, count: 30, size: [0.07, 0.2], wide: 0.7, high: 0.5, life: 30, take: 0.75, scatter: 0.09, gold: 0 }")
rep("{ on: breakDoor, count: 64, size: [0.08, 0.3], wide: 1.5, high: 1.3, life: 22, take: 0.6, scatter: 0.13 }","{ on: breakDoor, count: 64, size: [0.16, 0.56], wide: 1.5, high: 1.3, life: 12, take: 0.5, scatter: 0.2, gold: 1 }")
rep("{ on: breakHqDoors, count: 54, size: [0.08, 0.3], wide: DOORS.w, high: DOORS.h, life: 16, take: 0.7, scatter: 0.1 }","{ on: breakHqDoors, count: 54, size: [0.16, 0.6], wide: DOORS.w, high: DOORS.h, life: 12, take: 0.7, scatter: 0.12, gold: 1 }")
rep("how\n// much of his speed they take, and how far they scatter to the sides of his way (balls a frame).","how\n// much of his speed they take, how far they scatter to the sides of his way (balls a frame), and whether the gold of the lobby lights them.")
rep("    uniforms: { payHero: { value: new THREE.Vector4() } },\n    vertexShader: /* glsl */ `\nattribute vec3 aCorner;","    uniforms: { payHero: { value: new THREE.Vector4() }, uGold: { value: 0 } },\n    vertexShader: /* glsl */ `\nattribute vec3 aCorner;")
rep("    fragmentShader: /* glsl */ `\nvarying vec3 vCorner;\nvarying float vFace;\nvoid main() {","    fragmentShader: /* glsl */ `\nuniform float uGold;\nvarying vec3 vCorner;\nvarying float vFace;\nvoid main() {")
rep("  float l = 0.12 + 0.42 * edge + 1.1 * glint;\n  gl_FragColor = vec4(vec3(0.62, 0.92, 0.98) * l, 0.16 + 0.22 * edge);",
    "  float l = mix(0.12, 0.34, uGold) + mix(0.42, 0.8, uGold) * edge + mix(1.1, 2.0, uGold) * glint;\n  gl_FragColor = vec4(mix(vec3(0.62, 0.92, 0.98), vec3(1.25, 0.88, 0.38), uGold) * l, mix(0.16, 0.3, uGold) + 0.22 * edge);")
rep("  const seed = (v[1] ?? 0) * 3571 + 29\n","  ;(mesh.material as THREE.ShaderMaterial).uniforms.uGold!.value = b.gold\n  const seed = (v[1] ?? 0) * 3571 + 29\n")
open(p,'w').write(s)

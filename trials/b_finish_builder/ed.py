import re,io
def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert a in s, (path, a[:60])
        s=s.replace(a,b,1)
    open(path,'w').write(s)
A='src/boss/finish/acting.ts'
sub(A,[
("  // The arms come out: the arrow gets up.\n  arms?: number\n","  // The arms come out. The arrow starts to get up `LEAD` before, or at `stand` when it is given.\n  arms?: number\n  stand?: number\n"),
("  aura: number\n  burst: number\n","  aura: number\n  burst: number\n  // The ring of flame on the ground, 0 to 1.\n  ring: number\n"),
("export const GETUP = 0.95\n","export const GETUP = 0.95\nexport const LEAD = 0.75\n"),
("  sway: 0.12, // s it sways before the knees give\n  land: 0.42,","  sway: 0.1, // s it sways before the knees give\n  land: 0.4,"),
("  down: 0.75,","  down: 0.68,"),
("  breath: 0.9,","  breath: 0.6,"),
("  dip: 0.14, // s it dips","  dip: 0.1, // s it dips"),
("  up: 0.5, // s after the fist mark","  up: 0.42, // s after the fist mark"),
("  back: 0.27,","  back: 0.3,"),
("  blow: 0.15,","  blow: 0.14,"),
("gaps: [1.75, 1.15] as const","gaps: [1.3, 0.9] as const"),
("const none = (): Fx => ({ aura: 0, burst: 0,","const none = (): Fx => ({ aura: 0, burst: 0, ring: 0,"),
("  const fx = none()\n  const u = t - end\n","  const fx = none()\n  fx.ring = 1\n  const u = t - end\n"),
("  if (m.arms === undefined || t < m.arms) {","  const rise0 = m.arms === undefined ? undefined : m.stand ?? m.arms - LEAD\n  if (rise0 === undefined || t < rise0) {"),
("let pose = breathe(getUp(t - m.arms), t, smooth(span(t - m.arms, GETUP, GETUP + 0.5)))","let pose = breathe(getUp(t - rise0), t, smooth(span(t - rise0, GETUP, GETUP + 0.5)))"),
("""        const k = smooth(span(over, 0.05, 0.5)) * (1 - smooth(span(over, FIRE.smoke - 1.2, FIRE.smoke)))
        if (k > 0.01) {
          for (let n = 0; n < 2; n++) {
            const hand = pose.hands[n]!
            const w = toPage({ x: feet.x, y: feet.y, ground: 0, rise: pose.rise }, hand[0], hand[1] - 2, hand[2])
            fx.smoke.push({ x: w.x, y: w.y, z: w.z, k, age: over })
          }
        }
""",""),
("  return { up: true, pose: at(pose, feet.x, feet.y), fx, feet, press }\n}\n\nexport interface FinishEvent","""  if (m.end !== undefined && m.fire !== undefined && t >= m.end) {
    const over = t - m.end
    const k = smooth(span(over, 0.05, 0.5)) * (1 - smooth(span(over, FIRE.smoke - 1.2, FIRE.smoke)))
    if (k > 0.01) {
      for (let n = 0; n < 2; n++) {
        const hand = pose.hands[n]!
        const w = toPage({ x: feet.x, y: feet.y, ground: 0, rise: pose.rise }, hand[0], hand[1] - 2, hand[2])
        fx.smoke.push({ x: w.x, y: w.y, z: w.z, k, age: over })
      }
    }
  }
  return { up: true, pose: at(pose, feet.x, feet.y), fx, feet, press }
}

export interface FinishEvent"""),
("  hit('finish-standup', m.arms)\n","  hit('finish-standup', m.arms === undefined ? undefined : m.stand ?? m.arms - LEAD)\n"),
("const moving = smooth(span(t - m.walk, 0, 0.3))","const moving = smooth(span(t - m.walk, 0, 0.4))"),
])
R='src/cursor/stand/rig.ts'
sub(R,[
("spent: P([2, 27], -0.2, [[-14, 17, 6], [26, 16, 6]]","spent: P([2, 27], -0.2, [[-27, 22, 8], [37, 21, 8]]"),
("[[-13 - 5 * swing, 15 + 1.5 * dip, 6], [27 - 5 * swing, 14 + 1.5 * dip, 6]]","[[-25 - 5 * swing, 21 + 1.5 * dip, 8], [36 - 5 * swing, 20 + 1.5 * dip, 8]]"),
])
F='src/boss/finish/fx.ts'
sub(F,[
("d[n * 4 + 1] = Math.min(1, k) * (1 - fx.burst)","d[n * 4 + 1] = Math.min(1, k) * (1 - fx.burst) * fx.ring"),
("float a = clamp(core + rim * 0.9 + halo * 0.6 + rays * 2.2, 0.0, 1.0)","float a = clamp(core + rim * 0.9 + halo * 0.4 + rays * 1.5, 0.0, 1.0)"),
("u.uSize!.value = b.size * 10","u.uSize!.value = b.size * 8"),
("f.uCore!.value = 0.13","f.uCore!.value = 0.1"),
("""        vec3 blue = vec3(0.3, 0.6, 1.0);
        vec3 col = mix(blue * 1.25, vec3(0.8, 0.93, 1.35), clamp(glow * 0.45 + streak, 0.0, 1.0));
        col = mix(col, vec3(2.0), core);
        float alpha = clamp(core + glow * 0.62 + streak * 0.8, 0.0, 1.0)""","""        vec3 blue = vec3(0.1, 0.42, 1.0);
        vec3 col = mix(blue, vec3(0.5, 0.78, 1.25), clamp(glow * glow * 0.8, 0.0, 1.0));
        col = mix(col, vec3(0.86, 0.95, 1.4), clamp(streak, 0.0, 1.0));
        col = mix(col, vec3(2.0), core);
        float alpha = clamp(core + glow * 0.78 + streak * 0.85, 0.0, 1.0)"""),
("export const BEAM = { long: 2600, wide: 520, core: [5, 0.042], glow: [16, 0.2], speed: 4200 }","export const BEAM = { long: 2600, wide: 520, core: [4, 0.03], glow: [15, 0.19], speed: 4200 }"),
("""        float lines = 0.55 + 0.45 * vn(vec2(vMark.y * 3.0, y * 4.0 + vMark.y));
        float a = smoothstep(1.0, 0.25, abs(y)) * smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.8, vUv.x) * grain * lines * vMark.x;
        if (a < 0.004) discard;
        gl_FragColor = vec4(vec3(0.16, 0.13, 0.1), a * 0.62);""","""        float lines = 0.3 + 0.7 * smoothstep(0.3, 0.6, vn(vec2(vMark.y * 3.0, y * 3.0 + vMark.y)));
        float a = smoothstep(1.0, 0.4, abs(y)) * smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.85, vUv.x) * (0.6 + 0.4 * grain) * lines * vMark.x;
        if (a < 0.004) discard;
        gl_FragColor = vec4(vec3(0.12, 0.1, 0.08), a * 0.9);"""),
("puff(s.x + sway, s.y - 4 - 46 * u, s.z + 6 + 30 * u, 7 + 20 * u, seed, 0.5 * s.k * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - 0.5 * u), 0.5)","puff(s.x + sway, s.y - 3 - 58 * u, s.z + 6 + 30 * u, 6 + 17 * u, seed, 0.85 * s.k * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - 0.55 * u), 0.36)"),
])
I='src/boss/finish/index.ts'
sub(I,[
("power: FACE.power * up, reach","power: FACE.power * up * (1 - 0.8 * open), reach"),
])

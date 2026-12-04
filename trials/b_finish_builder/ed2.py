def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert a in s, (path, a[:70])
        s=s.replace(a,b,1)
    open(path,'w').write(s)
A='src/boss/finish/acting.ts'
sub(A,[
("export const LEAD = 0.75\n","export const LEAD = 0\n"),
("  hang: 0.2, // s after the end the arms stay out\n  drop: 0.7,","  hang: 0.12, // s after the end the arms stay out\n  drop: 0.6,"),
("let pose = breathe(getUp(t - rise0), t, smooth(span(t - rise0, GETUP, GETUP + 0.5)))",
"""// The rise plays under whatever follows it. A blast let go before it is over quickens what is left of it to end as the beam leaves.
  let risen = t - rise0
  if (m.fire !== undefined && t >= m.fire && m.fire - rise0 < GETUP) risen = m.fire - rise0 + ((t - m.fire) / FIRE.lead) * (GETUP - (m.fire - rise0))
  const rising = getUp(risen)
  let pose = breathe(rising, t, smooth(span(risen, GETUP, GETUP + 0.5)))"""),
("  let dir = 1\n  if (m.walk !== undefined && t >= m.walk) {","""  if (risen < GETUP) pose = { ...pose, rise: rising.rise, legs: rising.legs, arms: rising.arms, stretch: pose.stretch * rising.stretch }

  let dir = 1
  if (m.walk !== undefined && t >= m.walk) {"""),
("    pose = mixPose({ ...pose, toes: [dir, dir], knees: [dir, dir] }, stride, moving)\n","""    const falling = pose.hands
    pose = mixPose({ ...pose, toes: [dir, dir], knees: [dir, dir] }, stride, moving)
    // The arms go on dropping through the first step.
    const own = smooth(span(t - m.walk, 0.25, 0.85))
    pose.hands = [0, 1].map((n) => falling[n]!.map((v, a) => v + (stride.hands[n]![a]! - v) * Math.max(own, 1 - moving * 0 - 1 + own))) as unknown as StandPose['hands']
"""),
("      const f = t - m.fist\n","      const room = m.press !== undefined ? Math.min(1, (m.press - m.fist) / (LAST.up + LAST.back)) : 1\n      const f = (t - m.fist) / Math.max(0.2, room)\n"),
])
R='src/cursor/stand/rig.ts'
sub(R,[
("export const WALK = { step: 26, stance: 0.62, lift: 2.6, dip: 3.2, sway: 0.07, reach: 15 }","export const WALK = { step: 54, stance: 0.52, lift: 3, dip: 4.2, sway: 0.08, reach: 27, surge: 5 }"),
("  return P([3 * dir, 26 - WALK.dip * dip], -0.2 * dir","  const surge = WALK.surge * Math.sin((walked / WALK.step) * Math.PI * 2 - 1.2)\n  return P([(4 + surge) * dir, 25 - WALK.dip * dip], -0.24 * dir"),
])
S='pipeline/change002/finish-shots.mjs'
sub(S,[
("const M = { arms: 0, charge: 1.25, fire: 4.13, end: 6.26, walk: 7.7 }","const M = { arms: 0, charge: 0.1, fire: 4.13, end: 6.26, walk: 6.66 }\nconst LONG = 2.8"),
("    const long = WALK.far / SPEED + 0.6\n","    const long = LONG\n"),
("    input.marks.kneel = M.walk + long + 0.25\n    input.marks.fist = input.marks.kneel + 1.75\n    input.marks.press = input.marks.fist + 1.15\n","    input.marks.kneel = M.walk + long\n    input.marks.fist = input.marks.kneel + 1.3\n    input.marks.press = input.marks.fist + 0.9\n"),
("finish(7.3) })], 1) },","finish(7.12) })], 1) },"),
("const SPEED = 62\n",""),
("const share = u <= 0 ? 0 : u >= 1 ? 1 : smooth(smooth(u) * 0.5 + u * 0.5)","const share = u <= 0 ? 0 : u >= 1 ? 1 : smooth(u) * 0.3 + u * 0.7"),
("row(M.walk, 40).map((t, i) => M.walk + i * 4 / FPS)","row(M.walk, 44).map((t, i) => M.walk - 4 / FPS + i * 4 / FPS)"),
("row(-1 / FPS, 34), finish,","row(-1 / FPS, 36), finish,"),
])

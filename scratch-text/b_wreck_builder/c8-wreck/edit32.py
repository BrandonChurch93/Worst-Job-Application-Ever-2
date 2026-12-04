def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
F='src/arena/wounds/furrow.ts'; I='src/arena/wounds/index.ts'; S='src/arena/wounds/stuff.ts'; T='tests/c8-wounds-furrow.test.ts'
# the tearing front
rep(F,"  // rest: what the finishing beam throws breaks","""  // (The Builder, 4:44 PM MT: the plates rise as one wave just behind the head of the beam and fall behind it; from the low lens at 9864 to 9900 the ground must be seen torn open.)
  // MEASURED: the beam's head crosses the cut past the button in 12 frames, 9852 to 9864, and is off the page from 9864. The ground cannot break that fast and be seen breaking:
  // the floor is scored the frame the head passes, and tears open behind it at a front that runs along the cut at `front.speed` px a frame (the far wall at about 9891). The wave of plates
  // rises at that front; `front.deep`: frames after the front in which the cut there reaches its full depth.
  front: { speed: 22, deep: 14 },
  // rest: what the finishing beam throws breaks""")
rep(F,"export const lipOf = ","""// The film frame the tearing front passes a step of the cut: the frame the head passes it before the button and where the cut opens past it; later along the far stretch, by the front's own speed.
export function tornAt(s: Rut): number {
  const far = furrowFar()
  if (!far.length || s.d <= far[0]!.d) return s.born
  return Math.max(s.born, Math.round(far[0]!.born + (s.d - far[0]!.d) / FURROW.front.speed))
}
// How far along the beam (px from the hands) the tearing front stands at a film frame.
export function frontAt(frame: number): number {
  const far = furrowFar()
  if (!far.length || frame <= far[0]!.born) return Infinity
  return far[0]!.d + (frame - far[0]!.born) * FURROW.front.speed
}
export const lipOf = """)
rep(F,"side, s.born + Math.round(W.late * h(id, 91)), span(W.sizes","side, tornAt(s) + Math.round(W.late * h(id, 91)), span(W.sizes")
rep(F,"high: [60, 170], air: [0.5, 0.78], late: 3, skip: 0.22 },","high: [60, 170], air: [0.4, 0.62], late: 3, skip: 0.22 },")
rep(F,"    const far = furrowFar().filter((s) => s.born <= f && s.open > 0.6)","    const far = furrowFar().filter((s) => tornAt(s) <= f && s.open > 0.6)")
# the cut deepens to its full depth behind the front
rep(I,"aAmp: [end, F.cool, F.first, s.k]","aAmp: [Math.min(end, tornAt(s) + F.front.deep), F.cool, F.first, s.k]")
rep(I,"now.beamAt.value.set(b.x - PAGE.w / 2, PAGE.h / 2 - b.y, b.axis, b.head)","now.beamAt.value.set(b.x - PAGE.w / 2, PAGE.h / 2 - b.y, b.axis, b.head); now.front.value = Math.min(b.head, frontAt(f))")
rep(S,"export const now = { day:","export const now = { front: { value: 1e9 }, day:")
rep(S,"uniform float uLipLong;\n","uniform float uLipLong;\nuniform float uFront;\n")
rep(S,"  float behind = uBeamAt.w - dot( vX - uBeamAt.xy, uBeamWay.xy );","  // (uFront: how far along the beam the ground has torn open: the head itself at first, then the slower tearing front behind it.)\n  float behind = uFront - dot( vX - uBeamAt.xy, uBeamWay.xy );")
rep(S,"uLift: { value: furrow ? 2.5 : 1 }, uDay: now.day,","uLift: { value: furrow ? 2.5 : 1 }, uFront: now.front, uDay: now.day,")
# cracks by day: a thin dark line in the pale floor, no ribbon
rep(S,"""#ifdef TRENCH
    // (A crack or the swept beam's trench keeps a thin dark line down its middle: a crack in a pale floor, not a pale ribbon.)
    * ( 1.0 - 0.9 * smoothstep( 0.45, 0.8, vS.x ) )
#endif
  );
#endif""","""#ifdef TRENCH
    // (A crack or the swept beam's trench keeps a thin dark line down its middle: a crack in a pale floor, not a pale ribbon.)
    * ( 1.0 - 0.9 * smoothstep( 0.45, 0.8, vS.x ) )
#endif
  );
#ifdef TRENCH
  // Its walls give the floor back as the day returns, in grains: what stays is the thin dark line.
  if ( vS.x < 0.5 && wNoise( vP * 0.7 + 5.0 ) < uDay.x * 1.3 - 0.15 ) discard;
#endif
#endif""")
# tests: the wake rises at the tearing front
rep(T,"      // Thrown the frame the head passes its place, or a few frames after; from the lip, to rest beyond the rim on its own side.\n      expect(l.born).toBeGreaterThanOrEqual(near.born)\n      expect(l.born).toBeLessThanOrEqual(near.born + FURROW.wake.late + 2)","      // Thrown the frame the tearing front passes its place (the head itself before the button and where the cut opens; the slower front behind the head along the far stretch), or a few frames after;\n      // from the lip, to rest beyond the rim on its own side.\n      expect(l.born).toBeGreaterThanOrEqual(tornAt(near))\n      expect(l.born).toBeLessThanOrEqual(tornAt(near) + FURROW.wake.late + 2)")
rep(T,"import { FURROW, beamEnd, clearedAt,","import { FURROW, frontAt, tornAt, beamEnd, clearedAt,")
rep(I,"import { FURROW, beamEnd, clearedAt,","import { FURROW, frontAt, tornAt, beamEnd, clearedAt,")
rep(T,"  it('bursts along the furrow at each of the boss\\'s five breaks', () => {","""  it('tears open behind the beam\\'s head at a front that runs along the far cut, and the wave of plates rises at that front and falls behind it', () => {
    // (The Builder, 4:44 PM MT. MEASURED: the head is off the page from 9864; the front reaches the far wall between 9880 and 9900, so the low lens sees the ground being torn in its frames.)
    const far = furrowFar(), last = far[far.length - 1]!
    for (let i = 1; i < far.length; i++) expect(tornAt(far[i]!)).toBeGreaterThanOrEqual(tornAt(far[i - 1]!))
    for (const s of furrow()) expect(tornAt(s)).toBeGreaterThanOrEqual(s.born)
    expect(tornAt(far[0]!)).toBe(far[0]!.born)
    expect(tornAt(last)).toBeGreaterThanOrEqual(CUE.FIRE + 42)
    expect(tornAt(last)).toBeLessThanOrEqual(CUE.FIRE + 62)
    // The plates in the air at a frame started in one stretch behind the front, not all along the cut: a wave.
    const b0 = finishBeamAt(CUE.FIRE + 12)!
    const along = (l: { x0: number; y0: number }): number => { const p = page({ x: l.x0, y: l.y0 }); return (p.x - b0.x) * Math.cos(b0.aim) + (p.y - b0.y) * Math.sin(b0.aim) }
    const wake = furrowWake().filter((l) => along(l) > far[0]!.d)
    expect(wake.length).toBeGreaterThanOrEqual(30)
    const reach = (FURROW.wake.air[1] * 60 + FURROW.wake.late + 2) * FURROW.front.speed + 60
    for (const f of [CUE.FIRE + 26, CUE.FIRE + 34, CUE.FIRE + 42]) {
      const up = wake.filter((l) => l.born <= f && f < l.born + l.air * 60)
      expect(up.length, `plates in the air at ${f}`).toBeGreaterThanOrEqual(6)
      for (const l of up) { expect(along(l)).toBeLessThanOrEqual(frontAt(f) + 60); expect(along(l)).toBeGreaterThanOrEqual(frontAt(f) - reach) }
    }
  })

  it('bursts along the furrow at each of the boss\\'s five breaks', () => {""")

def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
A='src/arena/finish.ts'
rep(A,"import { filmFrameNow } from '../boss/film/cues'\n","import { filmFrameNow } from '../boss/film/cues'\nimport { roomDayNow } from './roomlight'\n")
rep(A,"// (The Builder, 2:28 PM MT: grey wisps stood over the fallen Submit button on film frame 10100.)","""// (The Builder, 5:51 PM MT: the soot star round the fallen button is the ground's own scorch; its look by day in the film goes toward the approved picture, a burn round the button
// along the beam's line, not a black star.) Film only: as the film's day comes back after the blast (the sky helper's roomDayNow, 0 whenever no film frame is drawn) the soot
// farther than `line` px from the trench's line and `button` px from the button's box thins to `left` of itself; inside those it stays. On the live site the scorch is as it was.
export const DAY_SCORCH = { line: [50, 170], button: [30, 130], left: 0.22, steps: 16 } as const
// (The Builder, 2:28 PM MT: grey wisps stood over the fallen Submit button on film frame 10100.)""")
rep(A,"""  const pose = (view: BossView, light?: (e: Emitter) => void, beam?: BeamDriver): void => {
    const t = view.time
""","""  // The soot by day (see DAY_SCORCH): the scorch's soot as it was painted, kept aside, and the picture's soot written anew from it at each step of the day.
  let sootOf: Uint8Array | null = null, sootKey = '', sootDay = 0
  const dayScorch = (day: number): void => {
    if (!job || !job.done) return
    if (sootKey !== job.key) { sootOf = null; sootDay = 0; sootKey = job.key }
    const q = Math.round(clamp01(day) * DAY_SCORCH.steps)
    if (q === sootDay) return
    const r = scorchReach(job.s, W, H), s = job.s, data = wounds.scorchData
    const wide = r.i1 - r.i0 + 1
    if (!sootOf) {
      sootOf = new Uint8Array(wide * (r.j1 - r.j0 + 1))
      for (let j = r.j0, n = 0; j <= r.j1; j++) for (let i = r.i0; i <= r.i1; i++) sootOf[n++] = data[(j * W + i) * 4]!
    }
    const k = q / DAY_SCORCH.steps, L = DAY_SCORCH.line, B = DAY_SCORCH.button
    const soft = (a: number, b: number, x: number): number => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u) }
    for (let j = r.j0, n = 0; j <= r.j1; j++) {
      const y = PAGE.h - (j + 0.5) * (PAGE.h / H)
      for (let i = r.i0; i <= r.i1; i++, n++) {
        const was = sootOf[n]!
        if (!was) continue
        const x = (i + 0.5) * (PAGE.w / W)
        const along = Math.max(0, Math.min(s.end, (x - s.sx) * s.ux + (y - s.sy) * s.uy))
        const keep = Math.max(1 - soft(L[0], L[1], Math.hypot(x - s.sx - s.ux * along, y - s.sy - s.uy * along)), 1 - soft(B[0], B[1], offButton(x, y)))
        data[(j * W + i) * 4] = Math.round(was * (1 - (1 - DAY_SCORCH.left) * (1 - keep) * k))
      }
    }
    wounds.scorch.needsUpdate = true
    sootDay = q
  }

  const pose = (view: BossView, light?: (e: Emitter) => void, beam?: BeamDriver): void => {
    const t = view.time
""")
rep(A,"Math.exp(-(view.boss.goneFor ?? 0) / SCORCH.cool)))\n\n    // The chips: thrown out","Math.exp(-(view.boss.goneFor ?? 0) / SCORCH.cool)))\n    dayScorch(filmFrameNow() === null ? 0 : roomDayNow())\n\n    // The chips: thrown out")
F='src/arena/wounds/furrow.ts'
rep(F,"out: [50, 250], high: [60, 170], air: [0.3, 0.4], late: 2, skip: 0.22 },","out: [50, 250], high: [130, 270], air: [0.3, 0.4], late: 2, skip: 0.22 },")

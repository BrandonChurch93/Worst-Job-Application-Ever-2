import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { project } from '../src/stage/camera'
import { lensNow, beatOf, type V3, type LensRow } from '../src/scenes/fight/camera-kit'
import { LENS as S1 } from '../src/scenes/fight/s1/lens'
import { LENS as S2 } from '../src/scenes/fight/s2/lens'
import { LENS as S3 } from '../src/scenes/fight/s3/lens'

const w = (x: number, y: number, z = 0): V3 => [x - 960, 540 - y, z]
const M0 = w(960, 650)
const MAT: Record<string, V3> = { 'WU-01': w(800, 610), 'WU-02': w(560, 540), 'WU-03': w(560, 540), 'WU-04': w(560, 540), 'WU-05': w(560, 540), 'WU-06': w(560, 540), 'WU-07': w(640, 540), 'WU-08': w(640, 540) }
const PATH: Record<string, [V3, V3]> = {
  'EN-01': [w(600, 690), w(600, 690)], 'EN-02': [w(600, 690), w(600, 690)], 'EN-03': [w(600, 690), w(600, 690)], 'EN-04': [w(600, 690), w(640, 690, 20)],
  'R1-01': [w(420, 690, 20), w(880, 660, 20)], 'R1-02': [w(960, 650, 150), w(860, 650, 260)], 'R1-03': [w(640, 760), w(700, 740)], 'R1-04': [w(520, 650, 60), w(840, 650, 120)],
  'R1-05': [w(860, 650, 120), w(200, 600)], 'R1-06': [w(300, 640), w(280, 600, 150)], 'R1-07': [w(400, 640, 420), w(190, 712)], 'R1-08': [w(200, 730), w(200, 730)],
  'WU-01': [w(200, 700), w(230, 620)], 'WU-02': [w(275, 517), w(275, 517)], 'WU-03': [w(275, 517), w(275, 517)], 'WU-04': [w(275, 517), w(275, 517)], 'WU-05': [w(275, 517), w(275, 517)], 'WU-06': [w(275, 517), w(275, 517)], 'WU-07': [w(275, 517), w(275, 517)], 'WU-08': [w(275, 517), w(275, 517)]
}
it('probe', () => {
  const out: string[] = []
  const rows: LensRow[] = [...S1, ...S2, ...S3]
  for (const r of rows) {
    const f = beatOf(r.from), u = beatOf(r.until)
    const M = MAT[r.id] ?? M0
    const places = (beat: number) => { const k = Math.min(1, Math.max(0, (beat - f) / (u - f))); const [a, b] = PATH[r.id]!; return { hero: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] as V3, machine: M } }
    for (const k of [0, 0.5, 0.999]) {
      const beat = f + (u - f) * k
      const n = lensNow(rows, beat, places)!
      const now = places(beat)
      const pts: Record<string, V3> = { he: now.hero, button: M, deck: [M[0], M[1], 130], mLeft: [M[0] - 200, M[1], 0], mRight: [M[0] + 200, M[1], 0], pillar2: w(157, 712, 100), heTop: [now.hero[0], now.hero[1], now.hero[2] + 125] }
      const line0 = Object.entries(pts).map(([name, q]) => { const s = project(n.shot.pose, q, 960, 540); return `${name} ${s.depth > 0 ? `${s.x.toFixed(0)},${s.y.toFixed(0)} x${s.pxPerUnit.toFixed(2)}` : 'behind'}` }).join(' | ')
      const e = n.shot.pose.eye
      const line = Math.atan2(M[1] - now.hero[1], M[0] - now.hero[0]), look = Math.atan2(e[1] - now.hero[1], e[0] - now.hero[0])
      let off = Math.abs(((look - line) * 180) / Math.PI) % 180; if (off > 90) off = 180 - off
      const steep = (Math.atan2(e[2] - now.hero[2], Math.hypot(e[0] - now.hero[0], e[1] - now.hero[1])) * 180) / Math.PI
      out.push(`${n.id} ${k} off ${off.toFixed(0)} steep ${steep.toFixed(0)} eye ${n.shot.pose.eye.map((v) => v.toFixed(0)).join(',')} :: ${line0}`)
    }
  }
  writeFileSync('/tmp/k1/zz-lens-probe.txt', out.join('\n') + '\n')
})

import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { project } from '../src/stage/camera'
import { beatOf, type V3 } from '../src/scenes/fight/camera-kit'
import { FIGHT_ROWS, fightLens } from '../src/scenes/fight/lens'

const w = (x: number, y: number, z = 0): V3 => [x - 960, 540 - y, z]
const STEPS: [string, number, number][] = [['5.1', 1150, 560], ['15.4', 1040, 565], ['17.1', 916, 556], ['18.3', 792, 547], ['18.4', 668, 538], ['19.1', 545, 529], ['23.3+', 700, 535], ['26.3+', 750, 537], ['26.4+', 800, 540], ['31.3', 1040, 550], ['36.1', 1000, 565], ['36.2', 1060, 570], ['36.3', 1120, 575], ['36.4', 1215, 585], ['39.2', 1115, 582], ['39.3', 1015, 578], ['39.4', 915, 575], ['40.4', 1300, 580], ['41.2', 1190, 602], ['41.4', 1150, 609], ['42.3', 1110, 617], ['42.4', 1070, 625], ['50.1', 1020, 635], ['50.3', 970, 645], ['50.4', 920, 655], ['50.4+', 870, 665], ['53.1', 1740, 493], ['53.2', 1770, 487], ['53.3', 1790, 483], ['54.1', 1800, 481]]
const machineAt = (beat: number): V3 => {
  const a = beatOf('52.1'), b = beatOf('52.4')
  if (beat >= a && beat < beatOf('53.1')) { const k = Math.min(1, (beat - a) / (b - a)); return w(870 + (1700 - 870) * k, 665 + (501 - 665) * k) }
  let at = STEPS[0]!
  for (const s of STEPS) if (beat >= beatOf(s[0])) at = s
  return w(at[1], at[2])
}
const EN = w(960, 650)
const PATH: Record<string, [V3, V3]> = {
  'EN-01': [w(600, 690), w(600, 690)], 'EN-02': [w(600, 690), w(600, 690)], 'EN-03': [w(600, 690), w(600, 690)], 'EN-04': [w(600, 690), w(640, 690, 20)],
  'R1-01': [w(420, 620, 20), w(1000, 570, 20)], 'R1-02': [w(1150, 560, 200), w(1050, 560, 300)], 'R1-03': [w(700, 700), w(760, 680)], 'R1-04': [w(600, 560, 60), w(960, 560, 200)],
  'R1-05': [w(960, 560, 200), w(250, 560)], 'R1-06': [w(330, 600), w(310, 560, 150)], 'R1-07': [w(600, 580, 420), w(390, 520)], 'R1-08': [w(390, 520), w(390, 520)],
  'WU-01': [w(390, 520), w(330, 518)], 'WU-02': [w(275, 517), w(275, 517)], 'WU-03': [w(275, 517), w(275, 517)], 'WU-04': [w(275, 517), w(275, 517)], 'WU-05': [w(275, 517), w(275, 517)], 'WU-06': [w(275, 517), w(275, 517)], 'WU-07': [w(275, 517), w(275, 517)], 'WU-08': [w(275, 517), w(275, 517)],
  'R2-01': [w(545, 535, 150), w(380, 535)], 'R2-02': [w(640, 540, 200), w(300, 517)], 'R2-03': [w(300, 520), w(520, 600, 40)], 'R2-04': [w(380, 600, 50), w(600, 600, 200)], 'R2-05': [w(800, 540, 220), w(560, 560)], 'R2-06': [w(600, 560), w(600, 560)], 'R2-07': [w(1040, 550, 220), w(1040, 550, 220)],
  'FW-01': [w(1040, 550, 220), w(1040, 550, 220)], 'FW-02': [w(1040, 550, 220), w(1040, 550, 220)],
  'FR-01': [w(1040, 550, 220), w(900, 550, 600)], 'FR-02': [w(880, 565, 150), w(1090, 585, 150)], 'FR-03': [w(900, 585, 150), w(700, 585, 150)], 'FR-04': [w(700, 585, 150), w(1215, 585, 250)], 'FR-05': [w(1215, 585, 220), w(700, 575)], 'FR-06': [w(560, 575), w(560, 575)], 'FR-07': [w(1150, 609), w(1150, 609)],
  'HU-01': [w(275, 517), w(620, 640)], 'HU-02': [w(620, 640), w(620, 640)], 'HU-03': [w(620, 640), w(620, 640)], 'HU-04': [w(620, 640), w(620, 640)], 'HU-05': [w(620, 640), w(620, 640)],
  'FI-01': [w(620, 640), w(620, 640)], 'FI-02': [w(620, 640), w(600, 644)], 'FI-03': [w(600, 644), w(600, 644)], 'FI-04': [w(600, 644), w(600, 644)], 'FI-05': [w(600, 644), w(600, 644)], 'FI-06': [w(600, 644), w(640, 650, 150)], 'FI-07': [w(700, 655, 150), w(700, 655, 150)], 'FI-08': [w(900, 640, 180), w(900, 640, 180)], 'FI-09': [w(1000, 620, 200), w(1000, 620, 200)], 'FI-10': [w(550, 650), w(550, 650)]
}
it('probe', () => {
  const out: string[] = []
  const xy = (p: { x: number; y: number; depth: number }): string => (p.depth > 0 ? `${p.x.toFixed(0)},${p.y.toFixed(0)}` : 'behind')
  for (const r of FIGHT_ROWS) {
    const f = beatOf(r.from), u = beatOf(r.until)
    const limbs = f >= beatOf('23.1')
    const places = (beat: number) => {
      const own = Object.entries(PATH).find(([id]) => { const q = FIGHT_ROWS.find((x) => x.id === id)!; return beat >= beatOf(q.from) && beat < beatOf(q.until) })
      const q = FIGHT_ROWS.find((x) => x.id === own![0])!
      const k = Math.min(1, Math.max(0, (beat - beatOf(q.from)) / (beatOf(q.until) - beatOf(q.from)))); const [a, b] = own![1]
      return { hero: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] as V3, machine: beat < beatOf('9.1') ? EN : machineAt(beat) }
    }
    for (const k of [0, 0.5, 0.999]) {
      const beat = f + (u - f) * k
      const n = fightLens(beat, places)!
      const now = places(beat), M = now.machine, e = n.shot.pose.eye
      const P = (q: V3) => project(n.shot.pose, q, 960, 540)
      const he = P(now.hero)
      const line = Math.atan2(M[1] - now.hero[1], M[0] - now.hero[0]), look = Math.atan2(e[1] - now.hero[1], e[0] - now.hero[0])
      let off = Math.abs(((look - line) * 180) / Math.PI) % 180; if (off > 90) off = 180 - off
      const steep = (Math.atan2(e[2] - now.hero[2], Math.hypot(e[0] - now.hero[0], e[1] - now.hero[1])) * 180) / Math.PI
      const inFrame = he.depth > 0 && he.x >= 0 && he.x <= 960 && he.y >= 0 && he.y <= 540
      out.push(`${n.id} ${k} ${inFrame ? 'IN' : 'out'} off ${off.toFixed(0)} steep ${steep.toFixed(0)} hePx ${(he.pxPerUnit * (limbs ? 125 : 70)).toFixed(0)} eyeZ ${e[2].toFixed(0)} :: he ${xy(he)} | m ${xy(P(M))} | mEye ${xy(P([M[0] - 150, M[1], 230]))} | mFront ${xy(P([M[0] - 161, M[1], 0]))} | mBack ${xy(P([M[0] + 162, M[1], 0]))} | deck ${xy(P([M[0], M[1], 200]))}${r.id === 'FI-09' ? ` | ne ${xy(P(w(1831, 82)))} | se ${xy(P(w(1824, 981)))} | p7 ${xy(P(w(1802, 712, 100)))}` : ''}${r.id === 'HU-01' ? ` | crater ${xy(P(w(275, 517)))} | rest ${xy(P(w(620, 640)))}` : ''}${r.id === 'R2-02' ? ` | pane ${xy(P(w(372, 550, 120)))}` : ''}`)
    }
  }
  writeFileSync('/tmp/k1/zz-lens-probe.txt', out.join('\n') + '\n')
})

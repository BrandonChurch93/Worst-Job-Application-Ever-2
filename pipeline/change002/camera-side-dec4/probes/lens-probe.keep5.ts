import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { project } from '../src/stage/camera'
import { at, nameAt, GRID } from '../src/scenes/fight/clock'
import { atOf, FOLDERS } from '../src/scenes/fight/contract'
import { placesAt, type LensRow, type V3 } from '../src/scenes/fight/kit/lens'
import { scene } from '../src/scenes/fight'

const CELLS = import.meta.glob<{ rows: readonly LensRow[]; lens: (a: ReturnType<typeof atOf>) => any; fades: (a: ReturnType<typeof atOf>) => readonly string[] }>('../src/scenes/fight/s*/lens.ts', { eager: true })
const w = (x: number, y: number, z = 0): V3 => [x - 960, 540 - y, z]
it('probe', () => {
  const out: string[] = []
  const xy = (p: { x: number; y: number; depth: number }): string => (p.depth > 0 ? `${p.x.toFixed(0)},${p.y.toFixed(0)}` : 'behind')
  let rowsSeen = 0
  for (const [path, c] of Object.entries(CELLS)) {
    if (!c.rows) continue
    for (const r of c.rows) {
      rowsSeen++
      const f = at(r.from), u = at(r.until)
      if (u <= f) { out.push(`${r.id} NO FRAME`); continue }
      const limbs = f >= at('23.1')
      for (const n of r.id === 'R1-05' ? [0, 1, 2, 3, 4, 5, 6, 7, 7.99].map((q) => Math.round(f + ((u - f) * q) / 8)) : [f, Math.round((f + u) / 2), u - 1]) {
        const a = atOf(n), pose = c.lens(a), now = placesAt(c.rows, a), M = now.machine, e = pose.eye
        const P = (q: V3) => project(pose, q, 960, 540)
        const he = P(now.hero)
        const line = Math.atan2(M[1] - now.hero[1], M[0] - now.hero[0]), look = Math.atan2(e[1] - now.hero[1], e[0] - now.hero[0])
        let off = Math.abs(((look - line) * 180) / Math.PI) % 180; if (off > 90) off = 180 - off
        const south = Math.abs((Math.atan2(e[0] - now.hero[0], -(e[1] - now.hero[1])) * 180) / Math.PI)
        const steep = (Math.atan2(e[2] - now.hero[2], Math.hypot(e[0] - now.hero[0], e[1] - now.hero[1])) * 180) / Math.PI
        const inFrame = he.depth > 0 && he.x >= 0 && he.x <= 960 && he.y >= 0 && he.y <= 540
        out.push(`${r.id} ${n} ${nameAt(n).name} ${inFrame ? 'IN' : 'out'} off ${off.toFixed(0)} steep ${steep.toFixed(0)} fromSouth ${south.toFixed(0)} hePx ${(he.pxPerUnit * (limbs ? 125 : 70)).toFixed(0)} eyeZ ${e[2].toFixed(0)} :: he ${xy(he)} | m ${xy(P(M))} | mEye ${xy(P([M[0] - 150, M[1], 230]))} | mFront ${xy(P([M[0] - 161, M[1], 0]))} | mBack ${xy(P([M[0] + 162, M[1], 0]))}${r.id === 'FI-09' ? ` | ne ${xy(P(w(1831, 82)))} | se ${xy(P(w(1824, 981)))} | p7 ${xy(P(w(1802, 712, 100)))}` : ''}${r.id === 'R1-06' ? ` | forelegNear ${xy(P(w(1311, 703)))} | forelegFar ${xy(P(w(1311, 417)))} | paneNear ${xy(P(w(1592, 750, 150)))} | paneFar ${xy(P(w(1592, 350, 150)))}` : ''}${r.id === 'HU-01' ? ` | crater ${xy(P(w(275, 517)))} | rest ${xy(P(w(620, 640)))}` : ''} | fades ${c.fades(a).join(' ') || 'none'}`)
      }
    }
  }
  let holes = 0, differ = 0, jumpsInRow = 0
  for (let n = 0; n < GRID.frames; n++) {
    const a = scene.frameAt(n).pose, b = scene.frameAt(n).pose
    if (JSON.stringify(a) !== JSON.stringify(b)) differ++
    const s = atOf(n), cell = CELLS[`../src/scenes/fight/${FOLDERS[s.seq]}/lens.ts`]
    if (!cell?.lens?.(s)) holes++
  }
  out.push(`ROWS ${rowsSeen} FRAMES ${GRID.frames} HOLES ${holes} DIFFER ${differ} ${jumpsInRow}`)
  writeFileSync('/tmp/k1/zz-lens-probe2.txt', out.join('\n') + '\n')
})

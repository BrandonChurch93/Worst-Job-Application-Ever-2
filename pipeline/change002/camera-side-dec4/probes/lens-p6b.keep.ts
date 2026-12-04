import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { project } from '../src/stage/camera'
import { at } from '../src/scenes/fight/clock'
import { atOf } from '../src/scenes/fight/contract'
import { placesAt, shotOf, type V3 } from '../src/scenes/fight/kit/lens'
import { BLOCKS, crosses, spotsAt } from '../src/boss/finish/camera'
import { rows } from '../src/scenes/fight/s2-bars-009-016/lens'

it('p6', () => {
  const out: string[] = []
  const b = BLOCKS.find((q) => q.id === 'pillar.6')!
  for (const r of rows.filter((q) => (q.id === 'R1-02' && q.from === '10.3') || (q.id === 'R1-05' && q.from === '13.3')))
  for (let n = at(r.from); n < at(r.until); n += 6) {
    const a = atOf(n), s = shotOf(rows, r, a), p = placesAt(rows, a), e = s.pose.eye as V3
    const his = spotsAt(p.hero, [40, 150]), its = spotsAt(p.machine, [160, 260])
    const h = his.filter((q) => crosses(e, q, b)).length, m = its.filter((q) => crosses(e, q, b)).length
    const xs: number[] = [], ys: number[] = []
    for (const x of [b.lo[0], b.hi[0]]) for (const y of [b.lo[1], b.hi[1]]) for (const z of [b.lo[2], b.hi[2]]) { const q = project(s.pose, [x, y, z], 960, 540); if (q.depth > 0) { xs.push(q.x); ys.push(q.y) } }
    const he = project(s.pose, [p.hero[0]!, p.hero[1]!, 75], 960, 540), mc = project(s.pose, [p.machine[0]!, p.machine[1]!, 130], 960, 540)
    out.push(`film ${n + 7004} his ${h}/${his.length} its ${m}/${its.length} pillar x ${Math.min(...xs).toFixed(0)}..${Math.max(...xs).toFixed(0)} y ${Math.min(...ys).toFixed(0)}..${Math.max(...ys).toFixed(0)} corners ${xs.length} | he ${he.x.toFixed(0)},${he.y.toFixed(0)} | m ${mc.x.toFixed(0)},${mc.y.toFixed(0)} | eye ${e.map((v) => v.toFixed(0)).join(',')}`)
  }
  writeFileSync('/tmp/k1/zz-p6b.txt', out.join('\n') + '\n')
})

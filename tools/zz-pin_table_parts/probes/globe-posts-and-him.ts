// Scratch probe (never wired): on the frames about a name, how far he is from each globe lamp's post, and what share of its full light the
// old table gives the globe there (its rest share, raised as he nears the post).
import { partsAt, tableShapes } from '../kit/table-parts'
import { ballAt } from '../kit/path'
import { at } from '../clock'
import { BALL, table } from '../../../table/layout'
import { ANSWER } from '../../../table/real/lights/levels'
const name = process.argv[2]!
for (let k = Number(process.argv[3]); k <= Number(process.argv[4]); k += Number(process.argv[5] ?? 1)) {
  const n = at(name) + k
  const b = ballAt(n) as any
  const list = tableShapes(partsAt(n)) as any[]
  const row: string[] = []
  for (const p of table.posts.filter((q: any) => q.lamp)) {
    const s = list.find((q) => q.id === `post.${p.id}`)
    const gap = Math.hypot(b.x - p.c[0], b.y - p.c[1]) - p.r - 0.5
    const t = Math.max(0, Math.min(1, 1 - gap / ANSWER.globeReach))
    const nearV = t * t * (3 - 2 * t)
    row.push(`${p.id} at ${p.c[0].toFixed(2)},${p.c[1].toFixed(2)} gap ${gap.toFixed(2)} share ${(ANSWER.globeRest + (1 - ANSWER.globeRest) * nearV).toFixed(2)} ${s ? 'in list z ' + (s.z0 / BALL).toFixed(2) + ' v ' + JSON.stringify(s.v ?? null) : 'NOT in list'}`)
  }
  console.log(name, '+', k, '| he', b.x.toFixed(2), b.y.toFixed(2), (b.z ?? 0).toFixed(2), '|', row.join(' | '))
}

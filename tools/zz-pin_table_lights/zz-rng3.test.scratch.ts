// SCRATCH, UNREAD: a probe, copied to tests/ under a name ending .test.ts for one run and removed. For every quarter frame it draws the table's
// shapes, then the light kit over them, and writes two hashes: the kit's own shapes (each with the id of the shape before it in the list), and
// the table's shapes the kit changed. Its last rows name every table shape the kit changed on any frame, and the count of bad numbers.
import { test } from 'vitest'
import { writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
test('rng3', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const md5 = (s: string): string => createHash('md5').update(s).digest('hex')
  const rows: string[] = []
  const touched = new Set<string>()
  let bad = 0, moved = 0, count = 0
  for (let n = 0; n <= clock.at('out'); n += 0.25) {
    const out: any[] = []
    parts.drawTable(n, out)
    const before = out.map((s) => JSON.stringify(s))
    lights.all(out, n)
    if (out.some((s) => [s.x, s.y, s.z0, s.z1, ...(s.v ?? [])].some((q: number) => typeof q === 'number' && !Number.isFinite(q)))) bad++
    const mine: string[] = [], changed: string[] = []
    const others = out.filter((s) => s.part !== 'pinball-lights')
    if (others.length !== before.length) moved++
    others.forEach((s, i) => { const j = JSON.stringify(s); if (j !== before[i]) { changed.push(j); touched.add(s.id) } })
    out.forEach((s, i) => { if (s.part === 'pinball-lights') { mine.push((i > 0 && out[i - 1].part !== 'pinball-lights' ? out[i - 1].id : '') + JSON.stringify(s)); count++ } })
    rows.push(n + ' ' + md5(mine.join('|')) + ' ' + md5(changed.join('|')))
  }
  rows.push('bad ' + bad + ' moved ' + moved + ' kitshapes ' + count)
  rows.push('touched ' + [...touched].sort().join(' '))
  writeFileSync(process.env.RNG_OUT as string, rows.join('\n'))
})

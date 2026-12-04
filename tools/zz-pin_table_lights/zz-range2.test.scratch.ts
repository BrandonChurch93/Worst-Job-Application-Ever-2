// SCRATCH, UNREAD (order 715): a probe; copy to tests/zz-rng2.test.ts to run, with RNG_OUT naming the file it writes; remove after.
// SCRATCH, UNREAD: as the range probe, with the table's own shapes in the list first (the parts kit's draw), so a switch that reads the list is seen.
import { test } from 'vitest'
import { writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
test('rng2', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const rows: string[] = []
  let bad = 0
  for (let n = 0; n <= clock.at('out'); n += 0.25) { const out: any[] = []; parts.drawTable(n, out); lights.all(out, n); if (out.some((s) => [s.x, s.y, s.z0, s.z1, ...(s.v ?? [])].some((q: number) => typeof q === 'number' && !Number.isFinite(q)))) bad++; rows.push(n + ' ' + createHash('md5').update(JSON.stringify(out)).digest('hex')) }
  rows.push('bad ' + bad)
  writeFileSync(process.env.RNG_OUT as string, rows.join('\n'))
})

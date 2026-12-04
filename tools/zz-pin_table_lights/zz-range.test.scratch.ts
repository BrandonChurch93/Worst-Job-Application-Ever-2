// SCRATCH, UNREAD: a probe, copied to tests/ under a name ending .test.ts for one run and removed. It writes a hash of everything the kit lays and of its levels for every half frame of the take to the file named in RNG_OUT; two runs with different switches, compared, give the frames a switch changes.
import { test } from 'vitest'
import { writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
test('rng', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const rows: string[] = []
  for (let n = 0; n <= clock.at('out'); n += 0.5) { const out: any[] = []; lights.all(out, n); rows.push(n + ' ' + createHash('md5').update(JSON.stringify(out) + JSON.stringify(lights.lightsAt(n))).digest('hex')) }
  writeFileSync(process.env.RNG_OUT as string, rows.join('\n'))
})

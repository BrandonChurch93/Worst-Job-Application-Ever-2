// SCRATCH, UNREAD: a probe; copy to tests/zz-far.test.ts to run; remove after. It writes hashes a frame of the whole list, of the table's shapes before the light kit, and of the light kit's own shapes (FAR_OUT
// names the file), so two takes that differ only in where the retired names stand can be compared: equal files, nothing of the kit draws ahead of them.
import { test } from 'vitest'
import { writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
test('far', async () => {
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const clock: any = await import('../src/scenes/pinball/clock')
  const rows: string[] = []
  const ids = new Map<string, number[]>()
  for (let n = 0; n < clock.at('out'); n += 0.5) {
    const out: any[] = []; parts.drawTable(n, out); const before = JSON.stringify(out); const k = out.length; lights.all(out, n)
    rows.push(n + ' ' + createHash('md5').update(JSON.stringify(out)).digest('hex') + ' ' + createHash('md5').update(before).digest('hex') + ' ' + createHash('md5').update(JSON.stringify(out.slice(k))).digest('hex') + ' ' + JSON.stringify(JSON.parse(before).map((s: any) => createHash('md5').update(JSON.stringify(s)).digest('hex').slice(0, 6) + s.id)))
    for (const s of out.slice(k)) { const id = s.id.replace(/\.\d+$/, ''); const r = ids.get(id); if (!r) ids.set(id, [n, n]); else r[1] = n }
  }
  rows.push('missing ' + JSON.stringify(lights.MISSING))
  for (const [id, r] of ids) rows.push('id ' + id + ' ' + r[0] + ' to ' + r[1])
  writeFileSync(process.env.FAR_OUT as string, rows.join('\n'))
})

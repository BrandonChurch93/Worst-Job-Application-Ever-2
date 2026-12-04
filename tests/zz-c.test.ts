await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { expect, it, vi } from 'vitest'
import fs from 'node:fs'
import { answersBlow, stoodAt, SETTLED } from '../src/boss/film/answers'
it('table', () => {
  const rows = JSON.parse(fs.readFileSync('/tmp/k2/contacts37.json', 'utf8')) as any[]
  const out = rows.map((r) => { const s = stoodAt(r[3]); return [r[0], r[3], r[4], r[1], r[2], 'answersBlow', answersBlow(r[3]) ?? 'none', 'stood', s ? s.kind + ' age ' + s.age.toFixed(0) : '-'].join(' | ') })
  console.log(out.join('\n'))
  expect(SETTLED.length).toBeGreaterThan(0)
})

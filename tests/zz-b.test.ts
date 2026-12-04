await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { expect, it, vi } from 'vitest'
import { stoodAt, startAt, SETTLED } from '../src/boss/film/answers'
it('probe', () => {
  const rows: string[] = []
  let last: any = null
  for (let f = 9436; f <= 9452; f += 1) { const s = stoodAt(f); if (!s) { rows.push(f + ' -'); last = null; continue }
    const step = last ? Math.hypot(s.x - last.x, s.y - last.y) : 0
    if (true || (last && s.kind !== last.kind)) rows.push([f, s.kind, s.age.toFixed(0), s.x.toFixed(0), s.y.toFixed(0), 'up', s.up.toFixed(0), 'lie', s.lie.toFixed(2), 'step', step.toFixed(1), s.lash ? 'lash ' + s.lash.leg + ' ' + s.lash.at.map((v) => v.toFixed(0)).join(',') : ''].join(' '))
    last = s }
  console.log(rows.join('\n'))
  expect(SETTLED.length).toBeGreaterThan(0)
})

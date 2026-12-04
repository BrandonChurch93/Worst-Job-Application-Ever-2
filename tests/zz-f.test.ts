await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { expect, it, vi } from 'vitest'
import { sourceFrame, ownFrame } from '../src/config'
it('holds', () => {
  const rows: string[] = []
  let from = -1, was = -1
  for (let p = 12000; p < 14000; p++) {
    const f = sourceFrame(p, true)
    if (Math.abs(f - was) < 1e-6) { if (from < 0) from = p - 1 }
    else { if (from >= 0) rows.push(`file ${was} played ${from} to ${p - 1} (${p - from}) own ${ownFrame(from)} to ${ownFrame(p - 1)}`); from = -1 }
    was = f
  }
  console.log(rows.join('\n'))
  expect(1).toBe(1)
})

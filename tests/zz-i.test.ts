await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { expect, it, vi } from 'vitest'
import { config, sourceFrame, ownFrame } from '../src/config'
it('holds', () => {
  const last = Math.round(config.film.units.reduce((a, u) => a + u.seconds, 0) * config.film.fps)
  const holds: [number, number][] = []
  for (let p = 7081, from = -1; p <= last + 1; p++) {
    const same = p <= last && Math.abs(sourceFrame(p, true) - sourceFrame(p - 1, true)) < 1e-6
    if (same && from < 0) from = p - 1
    if (!same && from >= 0) { holds.push([from, p - 1]); from = -1 }
  }
  console.log('last ' + last + '\n' + holds.map(([a, b]) => `${a}..${b} (${b - a + 1}) file ${sourceFrame(a, true)} own ${ownFrame(a)}..${ownFrame(b)}`).join('\n'))
  const frac: number[] = []
  for (let p = 7080; p <= last; p++) if (Math.abs(sourceFrame(p, true) - Math.round(sourceFrame(p, true))) > 1e-6) frac.push(p)
  console.log('fractional file frames: ' + frac.length + (frac.length ? ` ${frac[0]}..${frac[frac.length - 1]}` : ''))
  expect(1).toBe(1)
})

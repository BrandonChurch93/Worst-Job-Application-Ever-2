import { it } from 'vitest'
import { BEYOND, boltOf, lensOf, pulses } from '../src/arena/beyond'
it('probe', () => {
  const v = { time: 100, boss: { x: 960, y: 548, form: 1, health: 1, stage: 0, hitAt: null, big: null }, arrow: { x: 310, y: 421, flat: 0, flatAt: null }, breaks: [], hits: [] } as any
  const out: string[] = []
  for (const r of [150, 140, 130, 120]) {
    ;(BEYOND.bolt.near.him as any)[0] = r
    out.push(`him ${r}: ` + pulses().map((f) => { const h = boltOf(f, v), p = lensOf(f, v)!(h.x, h.y, h.z)!; return `${f} z${h.z} d${Math.round(Math.hypot(h.x - 310, h.y - 421))} at ${p[0].toFixed(2)},${p[1].toFixed(2)}` }).join(' | '))
  }
  console.log('Q ' + out.join('\nQ '))
})

import { test } from 'vitest'
import { seatAt } from '../src/scenes/pinball/s01/hero'
import * as seat from '../src/scenes/pinball/kit/seat'
import { lens } from '../src/scenes/pinball/s01/lens'
import { at } from '../src/scenes/pinball/clock'
test('turn', () => {
  const last = at('s02'); let prev: any = null; const o: string[] = []; const low: number[] = []
  for (let n = 0; n <= 156; n++) {
    const a: any = { n, seq: 1, local: n, frames: last, u: n / last, seconds: n / 60 }
    const pose = lens(a); const s = seatAt(n, pose.eye as any, pose as any)
    if (prev) { const d = Math.acos(Math.max(-1, Math.min(1, seat.dot(seat.unit(prev.tip), seat.unit(s.tip))))) * 180 / Math.PI
      if (d < 1 && n >= 14 && n <= 70) low.push(n)
      o.push(`${n}:${d.toFixed(1)}`) }
    prev = { tip: s.tip }
  }
  console.log(o.join(' ')); console.log('under 1 degree, 14 to 70:', low.join(','))
})

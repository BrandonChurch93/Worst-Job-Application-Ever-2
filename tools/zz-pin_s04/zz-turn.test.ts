import { test } from 'vitest'
import fs from 'fs'
import { seatAt, eyeAt } from '../src/scenes/pinball/s04/hero'
import { glassOf, seenHeading } from '../src/scenes/pinball/kit/poses-2'
import { ballAt } from '../src/scenes/pinball/kit/path'
import { dot, unit, type V3 } from '../src/scenes/pinball/kit/seat'
const deg = (a: V3, b: V3): number => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * 180) / Math.PI
test('turn', { timeout: 240000 }, () => {
  const rows: string[] = [], all: string[] = []
  for (let n = 429; n <= 486; n += 0.5) all.push(n + ' ' + JSON.stringify(seatAt(n, eyeAt({ n } as never)).seat))
  for (let n = 430; n <= 484; n++) {
    const e = eyeAt({ n } as never), a = seatAt(n, e), b = seatAt(n + 1, eyeAt({ n: n + 1 } as never)), c = seatAt(n + 2, eyeAt({ n: n + 2 } as never)), g = glassOf(ballAt(n))
    rows.push(`${n} step ${deg(a.seat.tip, b.seat.tip).toFixed(1)} two ${deg(a.seat.tip, c.seat.tip).toFixed(1)} head ${((seenHeading(a.seat, g, e) * 180) / Math.PI).toFixed(0)}`)
  }
  fs.writeFileSync(process.env.ZZOUT + '.seats', all.join('\n')); fs.writeFileSync(process.env.ZZOUT + '.steps', rows.join('\n'))
})

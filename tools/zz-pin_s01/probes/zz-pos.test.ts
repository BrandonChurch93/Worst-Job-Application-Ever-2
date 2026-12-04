import { test } from 'vitest'
import { writeFileSync } from 'node:fs'
import { glassOf } from '../src/scenes/pinball/kit/poses-2'
import { ballAt } from '../src/scenes/pinball/kit/path'
import * as seat from '../src/scenes/pinball/kit/seat'
import { project } from '../src/stage/camera'
import { lens } from '../src/scenes/pinball/s01/lens'
import { at } from '../src/scenes/pinball/clock'
test('pos', () => {
  const last = at('s02')
  const rows: any[] = []
  for (let n = 0; n < last; n++) {
    const a: any = { n, seq: 1, local: n, frames: last, u: n / last, seconds: n / 60 }
    const pose = lens(a)
    if (!pose) continue
    const p = project(pose, glassOf(ballAt(n)).at as any)
    rows.push({ n, x: p.x / 1920, y: p.y / 1080, r: (p.pxPerUnit * seat.ROOM.ball / 2) / 1080 })
  }
  writeFileSync('/tmp/pos678.json', JSON.stringify(rows))
})

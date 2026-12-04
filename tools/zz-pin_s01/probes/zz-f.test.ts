import { test } from 'vitest'
import { glassOf } from '../src/scenes/pinball/kit/poses-2'
import { ballAt } from '../src/scenes/pinball/kit/path'
import * as seat from '../src/scenes/pinball/kit/seat'
import { project } from '../src/stage/camera'
import { lens } from '../src/scenes/pinball/s01/lens'
test('f', () => {
  const row = (n: number) => { const pose: any = lens({ n, seq: 1, local: n, frames: 200, u: n / 200, seconds: n / 60 } as any); const p = project(pose, glassOf(ballAt(n)).at as any); return `${n}:${(p.x / 1920).toFixed(2)},${(p.y / 1080).toFixed(2)} h${((p.pxPerUnit * seat.ROOM.ball) / 1080).toFixed(3)}` }
  console.log('F ' + [30, 36, 40, 42, 44, 48, 54, 60, 64, 143, 144, 146, 148, 150, 152, 155, 160].map(row).join(' | '))
})

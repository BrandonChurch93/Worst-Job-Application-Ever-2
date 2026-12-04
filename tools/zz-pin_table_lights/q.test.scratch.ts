// SCRATCH, UNREAD (order 715): a probe, replaces no file. Imported by nothing. md5 before this line: fc3daa4265eddd33b270ec82554eb175.
import { test } from 'vitest'
import { table, TIER_Y, APRON_Y, BALL } from '../src/table/layout'
import { ballAt } from '../src/scenes/pinball/kit/path'
import { at } from '../src/scenes/pinball/clock'
test('q', () => {
  console.log(JSON.stringify(table.flippers.map((x: any) => ({ id: x.id, x: x.x, y: x.y, pivot: x.pivot, w: x.w, len: x.length }))), TIER_Y, APRON_Y, BALL)
  for (const e of ['drainIn', 'click2', 'click3', 'lampsOut', 'burstStreet', 'windUp']) console.log(e, at(e as any), JSON.stringify(ballAt(at(e as any))))
  console.log(JSON.stringify((table as any).drain ?? Object.keys(table)))
})

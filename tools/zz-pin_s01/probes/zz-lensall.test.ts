import { test } from 'vitest'
import { writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { lens } from '../src/scenes/pinball/s01/lens'
import * as table from '../src/scenes/pinball/s01/table'
import { at } from '../src/scenes/pinball/clock'
test('lensall', () => {
  const last = at('s02')
  const rows: any[] = []
  for (let n = 0; n < last; n += 0.5) rows.push(lens({ n, seq: 1, local: n, frames: last, u: n / last, seconds: n / 60 } as any))
  const s = JSON.stringify(rows)
  console.log('LENSALL rows', rows.length, 'md5', createHash('md5').update(s).digest('hex'), 'table exports ballAt', typeof (table as any).ballAt)
})

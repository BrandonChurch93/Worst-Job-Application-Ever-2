import { test } from 'vitest'
import { SPIRAL, TIER_Y, table } from '../src/table/layout'
test('scan', () => {
  console.log('s14 spiral', JSON.stringify(SPIRAL), TIER_Y)
  for (const m of table.models.filter((m) => m.tier === 2)) console.log('s14 model', m.id, JSON.stringify(m.box), m.h)
  for (const m of table.models.filter((m) => m.tier === 1 && m.box[1] + m.box[3] > 33)) console.log('s14 office', m.id, JSON.stringify(m.box), m.h)
})

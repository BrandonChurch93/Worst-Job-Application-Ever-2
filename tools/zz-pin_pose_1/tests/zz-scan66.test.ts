import { test } from 'vitest'
import { table, floorZ, TIER_Y } from '../src/table/layout'
test('scan66', () => {
  console.log('s66 G0', floorZ(0), 'TIER_Y', JSON.stringify(TIER_Y))
  for (const m of (table as any).models) { const b = m.box; if (b[1] + b[3] > 16 && b[1] < 29) console.log('s66', m.id, 'x', b[0], 'to', (b[0] + b[2]).toFixed(2), 'y', b[1], 'to', (b[1] + b[3]).toFixed(2), 'h', m.h, 'tier', m.tier, m.part) }
})

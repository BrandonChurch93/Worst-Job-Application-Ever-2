import { BALL, TIER_Y, floorZ, table } from '../../../table/layout'
import { at } from '../clock'
import { ballAt } from '../kit/path'
import { SIGNS } from '../kit/table-parts'
const m = table.models.find((x) => x.id === 'street.firehouse')!
const ty = TIER_Y[m.tier]!
console.log('model', JSON.stringify(m), 'tierY', ty, 'floorZ', floorZ(m.tier))
console.log('box in Street balls: x', m.box[0], 'to', m.box[0] + m.box[2], 'y', (m.box[1] - ty).toFixed(2), 'to', (m.box[1] + m.box[3] - ty).toFixed(2), 'roof', (m.base ?? 0) + m.h)
const n = at('signHit')
for (const k of [-4, -2, -1, 0, 1, 2, 4]) { const b = ballAt(n + k) as any; console.log('signHit', k, 'he', b.x.toFixed(2), (b.y - ty).toFixed(2), 'z', (b.z - floorZ(m.tier)).toFixed(2), 'v', b.vx?.toFixed(1), b.vy?.toFixed(1), b.vz?.toFixed(1)) }
// the sign's board by the kit's reckoning, with an assumed height of the words' block (h pixels)
for (const h of [32, 40]) {
  const foot = (m.box[1] + m.box[3]) * BALL - SIGNS.inset
  const cy = foot - (h / 2) * SIGNS.cos
  const z = (floorZ(m.tier) + (m.base ?? 0) + m.h) * BALL + SIGNS.lift + (h / 2) * SIGNS.sin
  console.log('h', h, 'board middle y (Street balls)', (cy / BALL - ty).toFixed(2), 'foot', (foot / BALL - ty).toFixed(2), 'height over floor (balls)', (z / BALL - floorZ(m.tier)).toFixed(2), 'x middle', m.box[0] + (m.signAt ? m.signAt[0] : m.box[2] / 2), 'wrap', (m.signAt ? m.signAt[1] : m.box[2]))
}

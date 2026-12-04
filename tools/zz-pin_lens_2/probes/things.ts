import { STREET } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
const Y = TIER_Y[2]!, G = floorZ(2)
for (const t of STREET) {
  let x0 = 99, x1 = -99, y0 = 99, y1 = -99, z1 = -99, z0 = 99
  for (let x = 2; x <= 18; x += 0.1) for (let y = -1; y <= 15; y += 0.1) for (let z = 0.05; z <= 9; z += 0.25) if (t.has([x, Y + y, G + z])) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z1 = Math.max(z1, z); z0 = Math.min(z0, z) }
  console.log(t.id, t.kind, x1 < x0 ? 'not met' : `x ${x0.toFixed(1)} to ${x1.toFixed(1)}, y ${y0.toFixed(1)} to ${y1.toFixed(1)}, up ${z0.toFixed(2)} to ${z1.toFixed(2)}`)
}
throw new Error('DONE')

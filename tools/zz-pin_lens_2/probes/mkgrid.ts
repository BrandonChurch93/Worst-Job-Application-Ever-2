import { STREET } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
import { writeFileSync } from 'node:fs'
const Y = TIER_Y[2]!, G = floorZ(2)
const X0 = 6, X1 = 17.2, Y0 = 2.4, Y1 = 7.4, Z0 = 0, Z1 = 5.4, H = 0.05
const NX = Math.round((X1 - X0) / H), NY = Math.round((Y1 - Y0) / H), NZ = Math.round((Z1 - Z0) / H)
const ids = ['highway', 'highway.hoop', 'highway.trestle', 'spiral', 'street.garage', 'street.spinner']
const th = ids.map((id) => STREET.find((t) => t.id === id)!)
const g = new Uint8Array(NX * NY * NZ)
const t0 = Date.now(); let n = 0
for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) {
  const p: [number, number, number] = [X0 + (i + 0.5) * H, Y + Y0 + (j + 0.5) * H, G + Z0 + (k + 0.5) * H]
  let m = 0; for (let b = 0; b < th.length; b++) if (th[b]!.has(p)) m |= 1 << b
  if (m) n++
  g[(i * NY + j) * NZ + k] = m
}
writeFileSync('/tmp/wiregrid.bin', g)
console.log('grid', NX, NY, NZ, 'cells met', n, 'in', ((Date.now() - t0) / 1000).toFixed(1), 's')
throw new Error('DONE')

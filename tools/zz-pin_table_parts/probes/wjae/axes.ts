// Scratch probe: how a ball's length across, outward and up at a floor's foot in the column lies on the page, through sequence 5's own lens.
import { hqHole, GLASS_OUT } from '../kit/table-parts'
import { lens } from '../s05/lens'
import { spanTake } from '../kit/s05-standin-take'
import { project, toWorld } from '../../../stage/camera'
import { BALL } from '../../../table/layout'
const W = 960, Ht = 540
const h = hqHole()
const fh = (h.top - h.foot) / GLASS_OUT.floors
for (let k = 0; k < 4; k++) {
  const name = `window.${k + 2}`
  const n0 = spanTake.frameOf(name)
  for (let n = n0; n <= n0 + 4; n++) {
    const pose = lens({ n } as never)!
    const b = spanTake.ballAt(n) as { x: number; y: number; z: number }
    const P = (x: number, y: number, z: number) => project(pose, toWorld(x * BALL, y * BALL, z * BALL) as [number, number, number], W, Ht)
    const z = -1 + h.foot + k * fh
    const o = P(h.x, h.y, z), ax = P(h.x + 1, h.y, z), ay = P(h.x, h.y + 1, z), az = P(h.x, h.y, z + 1), c = P(b.x, b.y, b.z)
    console.log(name, n, 'foot mid on page', o.x.toFixed(0), o.y.toFixed(0), '| his middle', c.x.toFixed(0), c.y.toFixed(0), 'r', (c.pxPerUnit * BALL / 2).toFixed(0), '| across +1:', (ax.x - o.x).toFixed(0), (ax.y - o.y).toFixed(0), '| outward +1:', (ay.x - o.x).toFixed(0), (ay.y - o.y).toFixed(0), '| up +1:', (az.x - o.x).toFixed(0), (az.y - o.y).toFixed(0))
  }
}

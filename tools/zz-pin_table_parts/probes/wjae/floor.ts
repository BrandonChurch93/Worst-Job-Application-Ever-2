// Scratch probe (never wired): the share of his glass's seen face that the shaft's floor hides, whole and torn open, through sequence 5's own lens.
// Lines of sight from the lens to places on his glass's near face, each weighed by how broad it lies to the lens; only the shaft's floor is
// counted, nothing else that may stand before him.
import { COLUMN, GLASS_OUT, STRUCK, TORN_FLOOR, shaftFloorRing } from '../kit/table-parts'
import { ballAt as kitBall } from '../kit/path'
import { at } from '../clock'
import { lens } from '../s05/lens'
import { spanTake } from '../kit/s05-standin-take'
import { toWorld } from '../../../stage/camera'
import { DOORS } from '../../../table/draw'
import { BALL, table } from '../../../table/layout'
import { local, localBalls, zone } from '../../../table/real/zone'
const z = zone('corporate')
const m = table.models.find((x) => x.id === 'corporate.hq')!
const p0 = localBalls(z, m.box[0], m.box[1]), p1 = localBalls(z, m.box[0] + m.box[2], m.box[1] + m.box[3])
const cx = (p0[0] + p1[0]) / 2, half = Math.abs(p1[0] - p0[0]) / 2 - GLASS_OUT.inset, cols = Math.round((2 * half) / GLASS_OUT.bay), bay = (2 * half) / cols
const yG = p1[1] + GLASS_OUT.glass, zA = p0[2] + (DOORS.plate + DOORS.plateH) * BALL, xa = cx - (GLASS_OUT.bays / 2) * bay, xb = cx + (GLASS_OUT.bays / 2) * bay, yS = p1[1] + COLUMN.back * BALL, zt = zA + 0.5
const off = local(z, 960, 540, 0)
const toLocal = (w: number[]): [number, number, number] => [w[0]! + off[0], w[1]! + off[1], w[2]! + off[2]]
const name = STRUCK.names[0]!
const kb = kitBall(at(name)), sb = spanTake.ballAt(at(name)) as { x: number; y: number; z: number }
const he = localBalls(z, kb.x, kb.y)
console.log('his place on', name, at(name), 'the kit\'s take', kb.x.toFixed(3), kb.y.toFixed(3), 'the span\'s take', sb.x.toFixed(3), sb.y.toFixed(3), '| shaft across', ((xb - xa) / BALL).toFixed(3), 'deep', ((yS - yG) / BALL).toFixed(3), 'balls; he from its walls: left', ((he[0] - xa) / BALL).toFixed(3), 'right', ((xb - he[0]) / BALL).toFixed(3), 'front', ((he[1] - yG) / BALL).toFixed(3), 'back', ((yS - he[1]) / BALL).toFixed(3))
const ring = shaftFloorRing(he[0], he[1], xa, xb, yG, yS)
const rs = ring.map((p) => Math.hypot(p.hole[0] - he[0], p.hole[1] - he[1]) / BALL), rims = ring.map((p) => Math.hypot(p.wall[0] - p.hole[0], p.wall[1] - p.hole[1]) / BALL)
console.log('hole: least', Math.min(...rs).toFixed(3), 'most', Math.max(...rs).toFixed(3), 'balls from his middle | rim left: least', Math.min(...rims).toFixed(3), 'most', Math.max(...rims).toFixed(3), 'balls')
const inHole = (x: number, y: number): boolean => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i]!.hole, b = ring[j]!.hole; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c } return c }
const N = 20000, R = BALL / 2
for (let n = Number(process.argv[2]); n <= Number(process.argv[3]); n++) {
  const pose = lens({ n } as never)!
  const b = spanTake.ballAt(n) as { x: number; y: number; z: number }
  const C = toLocal(toWorld(b.x * BALL, b.y * BALL, b.z * BALL)), E = toLocal(pose.eye as number[])
  let all = 0, whole = 0, torn = 0, under = 0, band = 0, bw = 0, bt = 0
  for (let i = 0; i < N; i++) {
    const u = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - u * u), a = i * 2.399963229728653
    const nrm = [r * Math.cos(a), r * Math.sin(a), u], P = [C[0] + R * nrm[0]!, C[1] + R * nrm[1]!, C[2] + R * nrm[2]!]
    const v = [E[0] - P[0]!, E[1] - P[1]!, E[2] - P[2]!], len = Math.hypot(v[0]!, v[1]!, v[2]!)
    const w = (nrm[0]! * v[0]! + nrm[1]! * v[1]! + nrm[2]! * v[2]!) / len
    if (w <= 0) continue
    all += w
    // The band over the doors, as a slab in the front's plane from the plate's foot to its upper edge: a line of sight that goes through the front under the floor's level is behind it.
    const ty = (yG - E[1]) / (P[1]! - E[1]), zy = E[2] + ty * (P[2]! - E[2])
    const behind = E[1] < yG && P[1]! > yG && zy < zA && zy > zA - DOORS.plateH * BALL
    if (!behind) band += w
    // The dark well's bed under the torn floor hides what of him is still under it.
    const zp = zA - DOORS.plateH * BALL + TORN_FLOOR.pit
    const bed = (): boolean => { if (P[2]! >= zp) return false; const t = (E[2] - zp) / (E[2] - P[2]!), x = E[0] + t * (P[0]! - E[0]), y = E[1] + t * (P[1]! - E[1]); return !(x < xa || x > xb || y < yG || y > yS) }
    const lost = (hole: boolean): boolean => { if (hole && bed()) return true; if (P[2]! >= zt || E[2] <= zt) return false; const t = (E[2] - zt) / (E[2] - P[2]!), x = E[0] + t * (P[0]! - E[0]), y = E[1] + t * (P[1]! - E[1]); return !(x < xa || x > xb || y < yG || y > yS) && !(hole && inHole(x, y)) }
    if (!behind && !lost(false)) bw += w
    if (!behind && !lost(true)) bt += w
    if (P[2]! >= zt || E[2] <= zt) { whole += w; torn += w; continue }
    under += w
    const t = (E[2] - zt) / (E[2] - P[2]!), x = E[0] + t * (P[0]! - E[0]), y = E[1] + t * (P[1]! - E[1])
    if (x < xa || x > xb || y < yG || y > yS) { whole += w; torn += w; continue }
    if (inHole(x, y)) torn += w
  }
  console.log(n, 'crown over the floor', ((C[2] + R - zt) / BALL).toFixed(3), 'balls | of his seen face under the floor\'s level', (under / all).toFixed(2), '| seen with the floor whole', (whole / all).toFixed(2), '| seen with it torn open', (torn / all).toFixed(2), '|| with the band counted: band alone', (band / all).toFixed(2), 'band and whole floor', (bw / all).toFixed(2), 'band and torn floor', (bt / all).toFixed(2), '| lens over him, degrees', (Math.asin((E[2] - C[2]) / Math.hypot(E[0] - C[0], E[1] - C[1], E[2] - C[2])) * 180 / Math.PI).toFixed(0))
}

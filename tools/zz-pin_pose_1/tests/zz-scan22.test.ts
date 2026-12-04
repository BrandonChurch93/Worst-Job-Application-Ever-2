import { test } from 'vitest'
import { lens } from '../src/scenes/pinball/s05/lens'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { atOf } from '../src/scenes/pinball/contract'
import { project } from '../src/stage/camera'
type V = [number, number, number]
const TH: any = { eye: [-657.924, -5082.900, 1025.638], target: [-657.924, -4621.368, 8.578], fov: 20 }
test('scan', () => {
  const a = spanTake.frameOf('shot5.6'), b = spanTake.frameOf('out')
  console.log('s22 tube', a, 'out', b)
  for (let n = a - 1; n <= b; n++) {
    const bl: any = spanTake.ballAt(Math.min(n, b))
    const he: V = [(bl.x - 10) * 96, -(bl.y - 5.625) * 96, (bl.z + 0.5) * 96]
    const p: any = n < b ? lens(atOf(n)) : TH
    const s = project(p, he, 960, 540), t = project(TH, he, 960, 540)
    const edge = project(p, [-960, he[1], 0], 960, 540)
    console.log(`s22 ${n} he balls ${[bl.x, bl.y, bl.z].map((x: number) => x.toFixed(2))} screen ${s.x.toFixed(0)},${s.y.toFixed(0)} size ${(s.pxPerUnit * 96 / 540).toFixed(3)} | under Thursday ${t.x.toFixed(0)},${t.y.toFixed(0)} size ${(t.pxPerUnit * 96 / 540).toFixed(3)} | page left edge on his row at ${edge.x.toFixed(0)} | eye ${p.eye.map((x: number) => x.toFixed(0))} tgt ${p.target.map((x: number) => x.toFixed(0))} fov ${p.fov} up ${p.up ?? '-'}`)
  }
})

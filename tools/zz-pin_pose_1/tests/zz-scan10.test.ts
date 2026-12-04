import { test } from 'vitest'
import { frameOf, ballAt } from '../src/scenes/pinball/kit/standin-s04-take'
import { seen, aim, type V3, type View } from '../src/scenes/pinball/kit/lens/math'
test('scan', () => {
  const p = ballAt(frameOf('click3')); const home: V3 = [p.x, p.y, p.z + 0.5]
  const D: V3 = [10, 19.75, -0.25]
  const back = (Math.atan2(home[0] - D[0], D[1] - home[1]) * 180) / Math.PI
  const off = (c: V3, round: number, up: number, far: number): V3 => { const r = (round * Math.PI) / 180, u = (up * Math.PI) / 180; return [c[0] + far * Math.cos(u) * Math.sin(r), c[1] - far * Math.cos(u) * Math.cos(r), c[2] + far * Math.sin(u)] }
  for (const up of [16, 18, 20, 22]) for (const far of [7, 8, 9.5]) for (const sy of [0.8, 0.84]) {
    let fov = 15, best = ''
    for (; fov < 50; fov += 0.5) {
      const eye = off(home, back - 12, up, far)
      const v: View = { eye, at: aim(eye, home, 0.45, sy, fov), fov }
      const he = seen(v, home), l = seen(v, [9.05, D[1], -0.25]), r = seen(v, [10.95, D[1], -0.25]), t = seen(v, [10, D[1], 0.9])
      if (t.y >= 0.05) { best = `fov ${fov} he size ${he.ball.toFixed(3)} door ${l.x.toFixed(2)}..${r.x.toFixed(2)} lampTop ${t.y.toFixed(3)} ratio ${(((r.x - l.x) * 16) / 9 / he.ball).toFixed(2)} eye ${eye.map((q) => q.toFixed(1)).join(',')}`; break }
    }
    console.log(`s10 up ${up} far ${far} sy ${sy}: ${best}`)
  }
})

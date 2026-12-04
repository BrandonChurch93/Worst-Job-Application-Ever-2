import { test } from 'vitest'
import { slabCarry } from '../src/arena/lava/slabs'
import { fileFilm, FIGHT_BEFORE as BEFORE, setPlayedFrame } from '../src/film-clock'
test('probe: where the floor carries the hull\'s front foot on played 11672', () => {
  const eye = [-1325.01, -312.96, 100.23], tgt = [-467, -49, 163]
  let f = [tgt[0] - eye[0], tgt[1] - eye[1], tgt[2] - eye[2]]; const n = Math.hypot(f[0], f[1], f[2]); f = f.map((v) => v / n)
  let r = [f[1], -f[0], 0]; const rn = Math.hypot(r[0], r[1]); r = r.map((v) => v / rn)
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], foc = 270 / Math.tan((12.5 * Math.PI) / 180)
  const P = (x: number, y: number, z: number): string => { const v = [x - eye[0], y - eye[1], z - eye[2]], d = v[0] * f[0] + v[1] * f[1] + v[2] * f[2]; return `(${Math.round(480 + (foc * (v[0] * r[0] + v[1] * r[1] + v[2] * r[2])) / d)},${Math.round(270 - (foc * (v[0] * u[0] + v[1] * u[1] + v[2] * u[2])) / d)})` }
  for (const own of [12031, 12061, 12090]) {
    const asFile = own + BEFORE, file = fileFilm(asFile)
    setPlayedFrame(own - 391, asFile)
    for (const [name, px, py] of [['barrel crater', 1196, 427], ['last hole', 829, 544], ['hull middle', 960, 650], ['cannon rest', 1260, 400]] as const) {
      const c = slabCarry(px, py, file, 0)
      console.log('FR own', own, 'file', file, name, 'page', px, py, 'slab', c.slab, 'z', c.z.toFixed(0), 'picture', P(c.x, c.y, c.z), 'z+60', P(c.x, c.y, c.z + 60))
    }
  }
  setPlayedFrame(null)
})

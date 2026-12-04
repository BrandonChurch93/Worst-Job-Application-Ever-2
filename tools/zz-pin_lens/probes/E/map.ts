import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { cover } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/cover'
import { rods, type V3 } from './geo'
// rods across his glass: nearer than his middle, or inside his glass
export function over(eye: V3, b: V3): { clear: number; by: string[] } {
  const d: V3 = [b[0] - eye[0], b[1] - eye[1], b[2] - eye[2]]; const L = Math.hypot(...d); const u: V3 = [d[0] / L, d[1] / L, d[2] / L]
  const by = new Set<string>(); let clear = 9
  for (const rod of rods) for (let i = 1; i < rod.pts.length; i++) {
    const a = rod.pts[i - 1]!, c = rod.pts[i]!; const sl = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); const steps = Math.max(1, Math.ceil(sl / 0.04))
    for (let j = 0; j <= steps; j++) {
      const t = j / steps; const p: V3 = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]
      const q: V3 = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]]
      const s = q[0] * u[0] + q[1] * u[1] + q[2] * u[2]
      if (s <= 0.05) continue
      const inside = Math.hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]) < 0.5 + rod.r
      if (s > L && !inside) continue
      const off = Math.hypot(q[0] - u[0] * s, q[1] - u[1] * s, q[2] - u[2] * s) * (L / s) - rod.r
      if (off < clear) clear = off
      if (off < 0.5) by.add(rod.id)
    }
  }
  return { clear, by: [...by] }
}
if (process.argv[1]!.includes('map')) {
  const [a, b, st, dist] = process.argv.slice(2).map(Number)
  for (let n = a!; n <= b!; n += st!) {
    const bl = take.ballAt(n); const c: V3 = [bl.x, bl.y, bl.z + 0.5]
    console.log(`n ${n} ball ${c.map((q) => q.toFixed(2)).join(',')}   (rows: elevation 5,15,25,35,50,70; columns: azimuth from south, -90 (west) to +90 (east) by 15; R rod over him, r rod within 0.7, S solid, w wire by the cover list, . clear)`)
    for (const el of [5, 15, 25, 35, 50, 70]) {
      let row = ''
      for (let az = -90; az <= 90; az += 15) {
        const e = (el * Math.PI) / 180, z = (az * Math.PI) / 180
        const eye: V3 = [c[0] + dist! * Math.cos(e) * Math.sin(z), c[1] + dist! * Math.cos(e) * Math.cos(z), c[2] + dist! * Math.sin(e)]
        const o = over(eye, c); const k = cover(eye, c)
        row += o.clear < 0.5 ? 'R' : k.solid > 0 ? 'S' : o.clear < 0.7 ? 'r' : k.wire > 0 ? 'w' : '.'
      }
      console.log(`  el ${String(el).padStart(2)}  ${row}`)
    }
  }
}

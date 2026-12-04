import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { rods, type V3 } from './geo'
// rod length seen within his glass (any depth up to 6 balls behind) and within his arrow's box, per lens place
export function score(eye: V3, b: V3): { glass: number; arrow: number } {
  const d: V3 = [b[0] - eye[0], b[1] - eye[1], b[2] - eye[2]]; const L = Math.hypot(...d); const u: V3 = [d[0] / L, d[1] / L, d[2] / L]
  const rl = Math.hypot(u[0], u[1]); const right: V3 = [-u[1] / rl, u[0] / rl, 0]
  const up: V3 = [right[1] * u[2] - right[2] * u[1], right[2] * u[0] - right[0] * u[2], right[0] * u[1] - right[1] * u[0]]
  let glass = 0, arrow = 0
  for (const rod of rods) for (let i = 1; i < rod.pts.length; i++) {
    const a = rod.pts[i - 1]!, c = rod.pts[i]!; const sl = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); const steps = Math.max(1, Math.ceil(sl / 0.02))
    let prev: [number, number] | null = null
    for (let j = 0; j <= steps; j++) {
      const t = j / steps; const q: V3 = [a[0] + (c[0] - a[0]) * t - eye[0], a[1] + (c[1] - a[1]) * t - eye[1], a[2] + (c[2] - a[2]) * t - eye[2]]
      const s = q[0] * u[0] + q[1] * u[1] + q[2] * u[2]
      if (s <= 0.05 || s > L + 8) { prev = null; continue }
      const k = L / s
      const x = (q[0] * right[0] + q[1] * right[1]) * k, y = (q[0] * up[0] + q[1] * up[1] + q[2] * up[2]) * k
      const inG = Math.hypot(x, y) < 0.5
      if (inG && prev) { const dl = Math.hypot(x - prev[0], y - prev[1]); glass += dl; if (Math.abs(x) < 0.32 && Math.abs(y) < 0.2) arrow += dl }
      prev = inG ? [x, y] : null
    }
  }
  return { glass, arrow }
}
const [a, b, dist, what] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4]), process.argv[5] ?? 'arrow']
for (let n = a; n <= b; n++) {
  const bl = take.ballAt(n); const c: V3 = [bl.x, bl.y, bl.z + 0.5]
  console.log(`n ${n} ball ${c.map((q) => q.toFixed(2)).join(',')}  rows el; cols az -90..+90 by 10; tenths of rod ${what}`)
  for (const el of [4, 7, 12, 18, 25, 35, 45]) {
    let row = ''
    for (let az = -90; az <= 90; az += 10) {
      const e = (el * Math.PI) / 180, z = (az * Math.PI) / 180
      const eye: V3 = [c[0] + dist * Math.cos(e) * Math.sin(z), c[1] + dist * Math.cos(e) * Math.cos(z), c[2] + dist * Math.sin(e)]
      const r = score(eye, c)
      row += String(Math.min(99, Math.round((what === 'arrow' ? r.arrow : r.glass) * 10))).padStart(3)
    }
    console.log(`  el ${String(el).padStart(2)} ${row}`)
  }
}

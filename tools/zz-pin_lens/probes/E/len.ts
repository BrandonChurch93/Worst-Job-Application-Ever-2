import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { cover } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/cover'
import { rods, type V3 } from './geo'
// length of rod (balls, as seen, at his depth) lying over his disc: before his middle or inside his glass
export function len(eye: V3, b: V3): number {
  const d: V3 = [b[0] - eye[0], b[1] - eye[1], b[2] - eye[2]]; const L = Math.hypot(...d); const u: V3 = [d[0] / L, d[1] / L, d[2] / L]
  let sum = 0
  for (const rod of rods) for (let i = 1; i < rod.pts.length; i++) {
    const a = rod.pts[i - 1]!, c = rod.pts[i]!; const sl = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); const steps = Math.max(1, Math.ceil(sl / 0.02))
    let prev: [number, number, number] | null = null
    for (let j = 0; j <= steps; j++) {
      const t = j / steps; const p: V3 = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]
      const q: V3 = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]]
      const s = q[0] * u[0] + q[1] * u[1] + q[2] * u[2]
      if (s <= 0.05) { prev = null; continue }
      const k = L / s
      const w: [number, number, number] = [(q[0] - u[0] * s) * k, (q[1] - u[1] * s) * k, (q[2] - u[2] * s) * k]
      const off = Math.hypot(...w)
      // seen over him: before the glass's own front face
      const depthIn = Math.sqrt(Math.max(0, 0.25 - Math.min(0.25, off * off)))
      const ok = off < 0.5 && s < L - depthIn + 0.02
      if (ok && prev) sum += Math.hypot(w[0] - prev[0], w[1] - prev[1], w[2] - prev[2])
      prev = ok ? w : null
    }
  }
  return sum
}
if (process.argv[1]!.endsWith('len.mjs')) {
  const [a, b, st, dist] = process.argv.slice(2).map(Number)
  for (let n = a!; n <= b!; n += st!) {
    const bl = take.ballAt(n); const c: V3 = [bl.x, bl.y, bl.z + 0.5]
    console.log(`n ${n} ball ${c.map((q) => q.toFixed(2)).join(',')}  rows el; cols az -100..+60 by 10; tenths of a ball of rod seen over his disc (S solid)`)
    for (const el of [5, 10, 15, 25, 35, 50]) {
      let row = ''
      for (let az = -100; az <= 60; az += 10) {
        const e = (el * Math.PI) / 180, z = (az * Math.PI) / 180
        const eye: V3 = [c[0] + dist! * Math.cos(e) * Math.sin(z), c[1] + dist! * Math.cos(e) * Math.cos(z), c[2] + dist! * Math.sin(e)]
        const k = cover(eye, c)
        row += k.solid > 0 ? '  S' : String(Math.min(99, Math.round(len(eye, c) * 10))).padStart(3)
      }
      console.log(`  el ${String(el).padStart(2)} ${row}`)
    }
  }
}

import { seen, aim, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { SPIRAL, SPIRAL_TOP } from '/home/user/workspace/wjae/src/table/layout'
const c: V3 = [17.7, Number(process.argv[2] ?? 49.14), -2.5]
const minHe = Number(process.argv[3] ?? 0.2)
const G = { x: 15.2, y: 37.75 + 5.45, r: SPIRAL.frame + 0.1 }
const TOP = -3 + SPIRAL_TOP + 0.2 + 0.1
const vis = (eye: V3, p: V3): boolean => {
  const dx = p[0] - eye[0], dy = p[1] - eye[1]; const l2 = dx * dx + dy * dy
  const t = ((G.x - eye[0]) * dx + (G.y - eye[1]) * dy) / l2
  const d = Math.abs((G.x - eye[0]) * dy - (G.y - eye[1]) * dx) / Math.sqrt(l2)
  if (d >= G.r) return true
  const half = Math.sqrt(G.r * G.r - d * d) / Math.sqrt(l2)
  for (const u of [t - half, t + half]) if (u > 0 && u < 1 && eye[2] + (p[2] - eye[2]) * u < TOP) return false
  return true
}
const rows: [number, string][] = []
for (let x = -6; x <= 20; x += 1) for (let y = 52; y <= 95; y += 2.5) for (let z = 0; z <= 16; z += 0.5) for (const fov of [12, 14, 16, 18, 20, 23, 26, 30, 35, 40]) for (const ac of [0.25, 0.4, 0.55, 0.7, 0.82]) {
  const eye: V3 = [x, y, z]
  const el = Math.atan2(z - c[2], Math.hypot(x - c[0], y - c[1])) * 180 / Math.PI
  if (el < Number(process.argv[4] ?? 14)) continue
  const probe = { eye, at: aim(eye, c, ac, 0.8, fov), fov }
  const b = seen(probe, c).ball
  if (b < minHe) continue
  const dn = 0.97 - b * 0.6
  const v = { eye, at: aim(eye, c, ac, dn, fov), fov }
  const h = seen(v, c), t = seen(v, [10, 19.75, 3]), f = seen(v, [10, 19.75, -1]), l = seen(v, [8.3, 19.75, 1]), r = seen(v, [11.7, 19.75, 1])
  if (t.y < 0.04 || l.x < 0.04 || r.x > 0.96 || h.x - h.ball * 0.35 < 0.02 || h.x + h.ball * 0.35 > 0.98) continue
  let n = 0, k = 0
  for (let hx = 8.3; hx <= 11.71; hx += 0.425) for (let hz = -1; hz <= 3.01; hz += 0.5) { n++; if (vis(eye, [hx, 19.75, hz])) k++ }
  if (k / n < 0.85) continue
  const hq = f.y - t.y
  rows.push([Math.min(hq, 0.3) + Math.min(h.ball, 0.2) * 0.5 + (k / n) * 0.05 - Math.abs((l.x + r.x) / 2 - 0.5) * 0.05, `el ${el.toFixed(0)} eye ${x},${y},${z} fov${fov} ac${ac} dn${dn.toFixed(2)}: he ${(h.ball * 100).toFixed(0)}% hq tall ${(hq * 100).toFixed(0)}% at ${(l.x * 100).toFixed(0)}-${(r.x * 100).toFixed(0)} top ${(t.y * 100).toFixed(0)} seen ${(k / n * 100).toFixed(0)}`])
}
rows.sort((p, q) => q[0] - p[0])
console.log(rows.length); console.log(rows.slice(0, 14).map((r) => r[1]).join('\n'))

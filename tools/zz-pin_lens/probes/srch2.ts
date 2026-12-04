import { seen, aim, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { SPIRAL, SPIRAL_TOP } from '/home/user/workspace/wjae/src/table/layout'
const c: V3 = [17.7, Number(process.argv[2] ?? 49.14), -2.5]
const G = { x: 15.2, y: 37.75 + 5.45, r: SPIRAL.frame + 0.1 }
console.log('garage top z', -3 + SPIRAL_TOP + 0.2, 'frame', SPIRAL.frame)
const clear = (eye: V3, p: V3): number => {
  // least distance, level, from the garage's middle to the line eye-p, signed: + when the line passes on the garage's left (smaller x)
  const dx = p[0] - eye[0], dy = p[1] - eye[1]; const l = Math.hypot(dx, dy)
  const t = ((G.x - eye[0]) * dx + (G.y - eye[1]) * dy) / (l * l)
  if (t <= 0 || t >= 1) return 9
  const qx = eye[0] + dx * t
  const d = Math.abs((G.x - eye[0]) * dy - (G.y - eye[1]) * dx) / l
  return (qx < G.x ? d : -d) - G.r
}
const TOP = -3 + SPIRAL_TOP + 0.2 + 0.1
const vis = (eye: V3, p: V3): boolean => {
  const dx = p[0] - eye[0], dy = p[1] - eye[1]; const l2 = dx * dx + dy * dy
  const t = ((G.x - eye[0]) * dx + (G.y - eye[1]) * dy) / l2
  const d = Math.abs((G.x - eye[0]) * dy - (G.y - eye[1]) * dx) / Math.sqrt(l2)
  if (d >= G.r) return true
  const half = Math.sqrt(G.r * G.r - d * d) / Math.sqrt(l2)
  for (const u of [t - half, t + half]) if (eye[2] + (p[2] - eye[2]) * u < TOP) return false
  return true
}
const rows: [number, string][] = []
for (const a of [-10, -15, -20, -25, -30, -35, -40, -45, -50]) for (const e of [26, 30, 34, 38, 42, 46, 50]) for (const D of [3.6, 4.0, 4.4, 4.8, 5.2, 5.6, 6.0]) for (const fov of [54, 58]) for (const ac of [0.76, 0.8, 0.84]) for (const dn of [0.72, 0.78, 0.84]) {
  const ar = a * Math.PI / 180, er = e * Math.PI / 180
  const eye: V3 = [c[0] + D * Math.sin(ar) * Math.cos(er), c[1] + D * Math.cos(ar) * Math.cos(er), c[2] + D * Math.sin(er)]
  const v = { eye, at: aim(eye, c, ac, dn, fov), fov }
  const h = seen(v, c), t = seen(v, [10, 19.75, 3]), f = seen(v, [10, 19.75, -1]), l = seen(v, [8.3, 19.75, 1]), r = seen(v, [11.7, 19.75, 1])
  let n = 0, k = 0
  for (let x = 8.3; x <= 11.71; x += 0.425) for (let z = -1; z <= 3.01; z += 0.5) { n++; if (vis(eye, [x, 19.75, z])) k++ }
  if (k / n < 0.6 || t.y < 0.02 || h.ball < 0.17 || h.x + h.ball * 0.3 > 0.95) continue
  const mid = (l.x + r.x) / 2
  if (mid < 0.3 || mid > 0.62) continue
  rows.push([h.ball - Math.abs(mid - 0.47) * 0.3 - e * 0.002 + (k / n) * 0.1, `a${a} e${e} D${D} fov${fov} ac${ac} dn${dn}: he ${(h.ball * 100).toFixed(0)}% hq ${(l.x * 100).toFixed(0)}-${(r.x * 100).toFixed(0)} top ${(t.y * 100).toFixed(0)} foot ${(f.y * 100).toFixed(0)} seen ${(k / n * 100).toFixed(0)} eye ${eye.map((q) => q.toFixed(1)).join(',')}`])
}
rows.sort((p, q) => q[0] - p[0])
console.log(rows.length); console.log(rows.slice(0, 25).map((r) => r[1]).join('\n'))

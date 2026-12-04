// SCRATCH: every roll that ends at the take's own place at the firehouse's jamb (4.95, 41.96), by the direction he comes from, against the highway's
// drawn things (his middle to the thing's skin, balls) and against the table's own posts and corners near the way.
import { model, off } from './model.mjs'
const M = await model()
const L = M.L
const g = 8
const front = [4.95, 41.96]
const floor = -3
const rods = M.rods
const posts = L.table.posts.filter((p) => p.tier === 2).map((p) => ({ id: p.id, c: p.c, r: p.r }))
const corners = [{ id: 'the firehouse\'s right jamb', c: [5.7, 41.55], r: 0 }, { id: 'the firehouse\'s corner', c: [5.75, 41.55], r: 0 }]
const skin = (p) => { let best = { d: Infinity }; for (const r of rods) { const d = off([p[0], p[1], floor + 0.5], r) - r.r; if (d < best.d) best = { d, name: r.name } } return best }
const seg2 = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - a[0] - dx * k, p[1] - a[1] - dy * k) }
const walls = []
for (const m of L.table.models.filter((m) => m.tier === 2 && m.solid)) { const [x, y, w, h] = m.box; const c = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; for (let i = 0; i < 4; i++) { if (m.id === 'street.firehouse' && i === 2) { walls.push({ id: m.id, a: [x + w, y + h], b: [5.7, y + h] }); walls.push({ id: m.id, a: [4.4, y + h], b: [x, y + h] }) } else walls.push({ id: m.id, a: c[i], b: c[(i + 1) % 4] }) } }
for (const q of L.table.slings.filter((q) => q.tier === 2)) for (const [a, b] of [[q.a, q.b], [q.b, q.c], [q.c, q.a]]) walls.push({ id: q.id, a, b })
for (const q of L.table.segs.filter((q) => q.tier === 2)) walls.push({ id: q.id, a: q.a, b: q.b })
const solid = (p) => { let best = { d: Infinity }; for (const q of posts) { const d = Math.hypot(p[0] - q.c[0], p[1] - q.c[1]) - q.r; if (d < best.d) best = { d, name: q.id } } for (const w of walls) { const d = seg2(p, w.a, w.b); if (d < best.d) best = { d, name: w.id } } return best }
const run = (deg, speed, far) => {
  // he arrives going (-cos, -sin) of the angle: 0 is from due east, positive from the south-east (down the page)
  const a = (deg * Math.PI) / 180
  const v1 = [-Math.cos(a) * speed, -Math.sin(a) * speed]
  let worst = { d: Infinity }
  let hit = { d: Infinity }
  let from = null
  for (let i = 0; i <= 1500; i++) {
    const u = (i / 1500) * (far / speed)
    const p = [front[0] - v1[0] * u, front[1] - v1[1] * u + 0.5 * g * u * u]
    const s = skin(p)
    if (s.d < worst.d) worst = { ...s, p }
    const h = solid(p)
    if (u > 0.02 && h.d < hit.d) hit = { ...h, p }
    from = p
  }
  return { worst, hit, from }
}
const speed = +(process.argv[2] ?? 33.9)
let best = null
let rolls = 0
const far = +(process.argv[3] ?? 8.5)
const okList = []; for (let deg = -90; deg <= 140; deg += 0.25) {
  const r = run(deg, speed, far)
  rolls++; if (r.worst.d >= 0.6 && r.hit.d >= 0.499) okList.push(deg)
  if (process.argv[4] && deg % 5 === 0) console.log('from', deg, 'degrees: nearest of the highway', r.worst.name, r.worst.d.toFixed(2), 'at', r.worst.p.map((v) => v.toFixed(2)).join(' '), '| nearest of the table', r.hit.name, r.hit.d.toFixed(2), '| 8.5 balls back he is at', r.from.map((v) => v.toFixed(1)).join(' '))
  if (r.hit.d >= 0.499 && (!best || r.worst.d > best.worst.d)) best = { deg, ...r }
}
console.log('rolls', rolls, 'speed', speed)
if (!best) console.log('NO roll comes in without striking a thing of the table'); else console.log('THE BEST that strikes nothing of the table on the way: from', best.deg, 'degrees, nearest of the highway', best.worst.name, best.worst.d.toFixed(3), 'at', best.worst.p.map((v) => v.toFixed(2)).join(' '), 'nearest of the table', best.hit.name, best.hit.d.toFixed(2))
console.log('CLEAR BY A TENTH and striking nothing, from degrees:', okList.length ? okList[0] + ' to ' + okList[okList.length - 1] + ' (' + okList.length + ' rolls; gaps: ' + okList.filter((d, i) => i > 0 && d - okList[i - 1] > 0.3).join(',') + ')' : 'none')

import { server, rollHome, steelAt, see, view, math, speedNow, blowT, W, H, P0, mouth, floor } from './s1.mjs'
import { model } from './model.mjs'
const M = await model()
// sample points on the rods near the foot
const pts = []
for (const r of M.rods) { if (Math.min(r.a[0], r.b[0]) > 9.5) continue; const L = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1], r.b[2] - r.a[2]); const k = Math.max(1, Math.ceil(L / 0.02)); for (let i = 0; i <= k; i++) pts.push({ name: r.name, p: [0, 1, 2].map((j) => r.a[j] + ((r.b[j] - r.a[j]) * i) / k) }) }
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const over = (n, p) => {
  // which rods fall on the steel ball's disc inside the picture, and whether nearer the lens than its middle
  const v = view(n); const q = see(n, p); const rad = q.wide / 2
  const mid = [p[0], p[1], floor + 0.5]
  const dm = dist(v.eye, mid)
  const hit = new Map()
  for (const s of pts) { const w = math.seen(v, s.p); if (!w.ahead) continue; const x = w.x * W, y = w.y * H; if (x < 0 || x > W || y < 0 || y > H) continue; const d = Math.hypot(x - q.x, y - q.y); if (d > rad) continue; const front = dist(v.eye, s.p) < dm; const key = s.name + (front ? ' (before it)' : ' (behind it)'); const up = (q.y - y) / rad; if (!hit.has(key) || up > hit.get(key)) hit.set(key, up) }
  return { q, hit }
}
const run = (s, show) => {
  const r = rollHome(s); const bad = []
  for (let n = 511; n <= 526; n++) { const p = steelAt(n / 60, r); if (!p) break; const o = over(n, p); const front = [...o.hit.keys()].filter((k) => k.endsWith('(before it)')); if (front.length) bad.push(n); if (show && (o.hit.size || n >= 515)) console.log('  ', n, 'steel at', p.map((x) => x.toFixed(2)).join(', '), 'in the picture middle', o.q.x.toFixed(0), o.q.y.toFixed(0), 'right rim', (o.q.x + o.q.wide / 2).toFixed(0), '|', [...o.hit.keys()].join('; ') || 'no rod on it') }
  return { bad, home: (blowT + r.T) * 60 }
}
console.log('NOW, speed', speedNow.toFixed(2)); console.log('   rods before it on', run(speedNow, true).bad.join(',') || 'none')
for (const s of [28, 30, 31.26, 32, 33, 34, 35.02, 36, 38, 40, 42, 44, 46, 50]) { const x = run(s, false); console.log('speed', s, 'steelHome', x.home.toFixed(3), 'rods before the steel ball inside the picture on', x.bad.join(',') || 'NONE') }
for (const s of [35.02, 36]) { console.log('speed', s); run(s, true) }
await server.close()

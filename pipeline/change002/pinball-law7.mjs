import { createServer } from 'vite'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const outDir = process.argv[2] ?? root + '/out/take'
mkdirSync(outDir, { recursive: true })
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const T = await server.ssrLoadModule('/src/scenes/pinball/kit/path.ts')
const plan = JSON.parse(readFileSync(root + '/src/scenes/pinball/take-plan.json', 'utf8'))
const P = Object.fromEntries(Object.entries(plan).map(([k, v]) => [k, v.v]))
const N = T.takeLength
const R = 0.5
const blows = T.namesOf('blow')
const rows = []
for (let n = 0; n <= N; n++) rows.push(T.ballAt(n))
const near = (a, b, pad) => blows.filter((e) => e.n >= a - pad && e.n <= b + pad)
const restOk = ['cup', 'held', 'bowl', 'house']

const falls = []
for (let n = 0; n < N; n++) {
  if (rows[n].speed < P.still || restOk.includes(rows[n].st)) continue
  for (let m = n + 1; m <= Math.min(N - 1, n + P.fallFrames); m++) {
    if (rows[m].speed < rows[n].speed * (1 - P.fall) && near(n, m, P.causeFrames).length === 0) { falls.push(m); break }
  }
}
const rests = []
for (let n = 0; n < N; n++) if (rows[n].speed < P.still && !restOk.includes(rows[n].st)) rests.push(n)
const tows = []
for (let n = 0; n < N; n++) {
  let top = 0
  for (let k = 0; k <= 8; k++) top = Math.max(top, T.ballAt(n + k / 8).speed * T.rateAt(n + k / 8))
  const d = Math.hypot(rows[n + 1].x - rows[n].x, rows[n + 1].y - rows[n].y, rows[n + 1].z - rows[n].z)
  if (d > (top / T.take.fps) * 1.05 + 0.01) tows.push(n)
}

const segDist = (p, a, b) => {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dy * u)
}
const boxDist = (p, b) => Math.hypot(Math.max(b[0] - p[0], 0, p[0] - b[0] - b[2]), Math.max(b[1] - p[1], 0, p[1] - b[1] - b[3]))
const t = L.table
const cuts = []
for (let n = 0; n < N; n++) {
  for (let k = 0; k < 4; k++) {
    const b = T.ballAt(n + k / 4)
    if (b.st !== 'roll') continue
    const tier = L.tierAt(b.y)
    if (Math.abs(b.z - L.floorZ(tier)) > 0.3) continue
    const p = [b.x, b.y]
    const struck = near(n, n, 2).map((e) => e.id)
    const hit = (id, d) => { if (d < R - P.slack && !struck.includes(id) && !cuts.some((c) => c[0] === n && c[1] === id)) cuts.push([n, id, Math.round((R - d) * 1000) / 1000]) }
    for (const s of t.segs) {
      if (s.tier !== tier) continue
      const gap = t.openings.find((o) => segDist(o.a, s.a, s.b) < 0.01 && segDist(o.b, s.a, s.b) < 0.01 && segDist(p, o.a, o.b) <= segDist(p, s.a, s.b) + 1e-9)
      hit(s.id, gap ? Math.min(Math.hypot(p[0] - gap.a[0], p[1] - gap.a[1]), Math.hypot(p[0] - gap.b[0], p[1] - gap.b[1])) : segDist(p, s.a, s.b))
    }
    for (const s of t.posts) if (s.tier === tier) hit(s.id, Math.hypot(p[0] - s.c[0], p[1] - s.c[1]) - s.r)
    for (const m of t.models) if (m.tier === tier && m.solid) for (const q of L.solids(m)) hit(m.id, boxDist(p, q))
    for (const m of t.bumpers) if (m.tier === tier) hit(m.id, Math.hypot(p[0] - m.c[0], p[1] - m.c[1]) - m.r)
    for (const m of t.targets) if (m.tier === tier && m.kind !== 'spinner') hit(m.id, boxDist(p, m.box))
    for (const s of t.slings) if (s.tier === tier) hit(s.id, Math.min(segDist(p, s.a, s.c), segDist(p, s.a, s.b), segDist(p, s.b, s.c)))
    for (const h of t.holds) if (h.kind === 'kicker' && h.tier === tier && h.id === 'corporate.revolving') hit(h.id, Math.hypot(p[0] - h.c[0], p[1] - h.c[1]) - P.doorReach + R)
    for (const f of t.flippers) {
      if (f.tier !== tier) continue
      const a = (T.trackAt('flipper.' + f.index, n + k / 4) * Math.PI) / 180
      const side = f.side === 'left' ? 1 : -1
      const tip = [f.pivot[0] + side * L.FLIP_REACH * Math.cos(a), f.pivot[1] + L.FLIP_REACH * Math.sin(a)]
      const dx = tip[0] - f.pivot[0]
      const dy = tip[1] - f.pivot[1]
      const u = Math.max(0, Math.min(1, ((p[0] - f.pivot[0]) * dx + (p[1] - f.pivot[1]) * dy) / (dx * dx + dy * dy)))
      hit(f.id, Math.hypot(p[0] - f.pivot[0] - dx * u, p[1] - f.pivot[1] - dy * u) - (L.FLIP.radius + (L.FLIP.tip - L.FLIP.radius) * u))
    }
  }
}

const list = (a) => (a.length ? a.join(' ') : 'none')
console.log('frames', N)
console.log('speed falls with no seen cause:', list(falls))
console.log('rests outside the allowed places:', list(rests))
console.log('moved faster than his own speed (a tow or a jump):', list(tows))
console.log('cuts into a solid thing:', cuts.length ? cuts.map((c) => c.join(':')).join(' ') : 'none')

const csv = ['n,seconds,rate,x,y,z,speed,carried,fire']
for (let n = 0; n < N; n++) { const b = rows[n]; csv.push([n, T.timeAt(n).toFixed(4), b.rate.toFixed(3), b.x.toFixed(3), b.y.toFixed(3), b.z.toFixed(3), b.speed.toFixed(2), b.st, b.fire].join(',')) }
writeFileSync(outDir + '/pinball-take-frames.csv', csv.join('\n') + '\n')
writeFileSync(outDir + '/pinball-take-names.json', JSON.stringify(T.take.names, null, 1) + '\n')

const W = 1500
const H = 700
const m = { l: 70, r: 110, t: 40, b: 150 }
const X = (n) => m.l + ((W - m.l - m.r) * n) / N
const top = Math.max(P.full * 1.1, ...rows.map((b) => b.speed))
const Y = (v) => H - m.b - ((H - m.t - m.b) * v) / top
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="DejaVu Sans, sans-serif" font-size="13"><rect width="${W}" height="${H}" fill="#fff"/>`
for (let v = 0; v <= 10; v += 1) { const y = Y((v * P.full) / 10); svg += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="${v % 5 === 0 ? '#999' : '#ddd'}"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end">${v}</text>` }
for (let n = 0; n <= N; n += 30) svg += `<line x1="${X(n)}" x2="${X(n)}" y1="${m.t}" y2="${H - m.b}" stroke="#eee"/><text x="${X(n)}" y="${H - m.b + 16}" text-anchor="middle">${n}</text>`
svg += `<polyline fill="none" stroke="#c22" stroke-width="2" points="${rows.slice(0, N).map((b, n) => X(n).toFixed(1) + ',' + Y(b.speed).toFixed(1)).join(' ')}"/>`
let row = 0
for (const e of T.take.names) {
  if (e.kind === 'cut' || e.kind === 'border') { svg += `<line x1="${X(e.n)}" x2="${X(e.n)}" y1="${m.t}" y2="${H - m.b}" stroke="#27c" stroke-dasharray="4 3"/>`; continue }
  const y = H - m.b + 34 + (row++ % 6) * 17
  svg += `<line x1="${X(e.n)}" x2="${X(e.n)}" y1="${Y(0)}" y2="${y - 11}" stroke="${e.kind === 'blow' ? '#000' : '#aaa'}"/><text x="${X(e.n) + 2}" y="${y}" fill="${e.kind === 'blow' ? '#000' : '#777'}">${e.name} ${e.n}</text>`
}
for (const n of [...falls, ...rests]) svg += `<rect x="${X(n) - 1}" y="${m.t}" width="3" height="${H - m.t - m.b}" fill="#f80" opacity="0.5"/>`
svg += `<text x="${m.l}" y="24" font-size="16">${process.argv[3] ?? ''}</text><text x="14" y="${m.t - 10}">0 to 10</text></svg>`
await sharp(Buffer.from(svg)).png().toFile(outDir + '/pinball-take-speed.png')
await server.close()

// SCRATCH, UNREAD (pin_take_5), imported by nothing. A trial that would replace pipeline/change002/pinball-law7.mjs (the builder's; md5 c47ebc49945508d7820345d2b1632f9f at his head 8996abc2).
import { createServer } from 'vite'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = '/home/user/workspace/film'
const redirect = { name: 't5-take', enforce: 'pre', resolveId(id, from) { if (id.endsWith('take.json') && from && from.endsWith('kit/path.ts')) return '/home/user/workspace/film/out/t5/take.json' } }
const outDir = process.argv[2] ?? root + '/out/take'
mkdirSync(outDir, { recursive: true })
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, plugins: [redirect], appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const T = await server.ssrLoadModule('/src/scenes/pinball/kit/path.ts')
const plan = JSON.parse(readFileSync(root + '/src/scenes/pinball/take-plan.json', 'utf8'))
const P = Object.fromEntries(Object.entries(plan).map(([k, v]) => [k, v.v]))
const N = T.takeLength
const A = Number(process.argv[4] ?? 0)
const B = Math.min(N, Number(process.argv[5] ?? N))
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
for (let n = 0; n < N; n++) if (rows[n].speed < P.still && !restOk.includes(rows[n].st) && !(blows.some((e) => n >= e.n && n - e.n <= P.causeFrames) && rows[n + 1].speed > rows[n].speed)) rests.push(n)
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

const causes = T.take.causes ?? []
const climbs = []
for (let n = 0; n < N; n++) {
  const g = T.legAt(T.timeAt(n + 0.5))
  const up = g.k === 'free' && (g.st === 'roll' || g.st === 'air') && T.ballAt(n + 0.5).vy < 0
  if (up && climbs.length && climbs[climbs.length - 1].n1 === n) climbs[climbs.length - 1].n1 = n + 1
  else if (up) climbs.push({ name: P.climbName, n0: n, n1: n + 1 })
}
const spans = [...causes, ...climbs]
const bare = []
for (let n = Math.max(0, A); n < Math.min(N - 1, B); n++) {
  if (rows[n + 1].speed >= rows[n].speed - P.fallLeast) continue
  if (near(n, n + 1, P.causeFrames).length || spans.some((c) => n + 1 >= c.n0 && n <= c.n1)) continue
  bare.push(n + 1)
}

const list = (a) => (a.length ? a.join(' ') : 'none')
console.log('frames', N)
console.log('speed falls with no seen cause:', list(falls))
console.log('falls of any size beside no named cause:', list(bare))
console.log('rests outside the allowed places:', list(rests))
console.log('moved faster than his own speed (a tow or a jump):', list(tows))
console.log('cuts into a solid thing:', cuts.length ? cuts.map((c) => c.join(':')).join(' ') : 'none')
console.log('causes:', spans.map((c) => c.name + ' ' + c.n0 + ' to ' + c.n1).join(', '))

const csv = ['n,seconds,rate,x,y,z,speed,carried,fire']
for (let n = 0; n < N; n++) { const b = rows[n]; csv.push([n, T.timeAt(n).toFixed(4), b.rate.toFixed(3), b.x.toFixed(3), b.y.toFixed(3), b.z.toFixed(3), b.speed.toFixed(2), b.st, b.fire].join(',')) }
writeFileSync(outDir + '/pinball-take-frames.csv', csv.join('\n') + '\n')
writeFileSync(outDir + '/pinball-take-names.json', JSON.stringify(T.take.names, null, 1) + '\n')

const W = 1500
const H = 764
const m = { l: 60, r: 30, t: 214, b: 170 }
const X = (n) => m.l + ((W - m.l - m.r) * (n - A)) / (B - A)
const seen = rows.slice(A, Math.min(B, N - 1) + 1)
const steps = Math.max(12, Math.ceil((Math.max(...seen.map((b) => b.speed)) * 10) / P.full) + 1)
const top = (steps * P.full) / 10
const Y = (v) => H - m.b - ((H - m.t - m.b) * v) / top
const gap = 15
const spread = (xs) => {
  const p = []
  xs.forEach((x, i) => p.push(i ? Math.max(x, p[i - 1] + gap) : x))
  const hi = W - m.r
  for (let i = p.length - 1; i >= 0; i--) p[i] = Math.min(p[i], i === p.length - 1 ? hi : p[i + 1] - gap)
  return p
}
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="DejaVu Sans, sans-serif" font-size="12"><rect width="${W}" height="${H}" fill="#fff"/>`
for (let v = 0; v <= steps; v += 1) { const y = Y((v * P.full) / 10); svg += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="${v % 5 === 0 ? '#999' : '#ddd'}"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end">${v}</text>` }
const tick = B - A > 400 ? 60 : B - A > 150 ? 30 : 10
for (let n = Math.ceil(A / tick) * tick; n < B; n += tick) svg += `<line x1="${X(n)}" x2="${X(n)}" y1="${m.t}" y2="${H - m.b}" stroke="#e4e4e4"/><text x="${X(n) + 3}" y="${m.t + 13}" fill="#555" font-size="11">n ${n}</text>`
const shown = spans.filter((c) => c.n1 >= A && c.n0 <= B)
const said = shown.filter((c) => c.name !== P.climbName)
const saidX = spread(said.map((c) => X(Math.max(A, c.n0))))
const capX = shown.map((c) => saidX[said.indexOf(c)])
shown.forEach((c, i) => {
  const x0 = X(Math.max(A, c.n0))
  const x1 = Math.max(x0 + 2, X(Math.min(B, c.n1)))
  svg += `<rect x="${x0}" y="${m.t}" width="${x1 - x0}" height="${H - m.t - m.b}" fill="#2a8" opacity="0.14"/><rect x="${x0}" y="${m.t - 6}" width="${x1 - x0}" height="5" fill="#2a8"/>`
  if (c.name !== P.climbName) svg += `<line x1="${x0}" y1="${m.t - 6}" x2="${capX[i]}" y2="${m.t - 20}" stroke="#2a8"/><text transform="rotate(-90 ${capX[i] + 4} ${m.t - 24})" x="${capX[i] + 4}" y="${m.t - 24}" fill="#175">${c.name} ${c.n0} to ${c.n1}</text>`
})
svg += `<polyline fill="none" stroke="#c22" stroke-width="2" points="${seen.map((b, i) => X(A + i).toFixed(1) + ',' + Y(b.speed).toFixed(1)).join(' ')}"/>`
const told = T.take.names.filter((e) => e.n >= A && e.n <= B)
const tagX = spread(told.map((e) => X(e.n)))
told.forEach((e, i) => {
  const edge = e.kind === 'cut' || e.kind === 'border'
  const lineCol = e.kind === 'blow' ? '#000' : edge ? '#27c' : '#aaa'
  const textCol = e.kind === 'blow' ? '#000' : edge ? '#15a' : '#666'
  const y0 = H - m.b + 6
  svg += `<line x1="${X(e.n)}" x2="${X(e.n)}" y1="${edge ? m.t : Y(0)}" y2="${y0}" stroke="${lineCol}"${edge ? ' stroke-dasharray="4 3"' : ''}/><line x1="${X(e.n)}" y1="${y0}" x2="${tagX[i]}" y2="${y0 + 16}" stroke="${lineCol}"/><text transform="rotate(90 ${tagX[i] - 4} ${y0 + 20})" x="${tagX[i] - 4}" y="${y0 + 20}" fill="${textCol}">${e.name} ${e.n}</text>`
})
for (const n of [...falls, ...rests, ...bare]) if (n >= A && n <= B) svg += `<rect x="${X(n) - 1}" y="${m.t}" width="3" height="${H - m.t - m.b}" fill="#f80" opacity="0.6"/>`
const keyLines = P.graphKey.split(' ').reduce((ls, w) => ((ls[ls.length - 1] + ' ' + w).length > P.keyWide ? ls.push(w) : (ls[ls.length - 1] = (ls[ls.length - 1] + ' ' + w).trim()), ls), [''])
svg += `<text x="${m.l}" y="22" font-size="16">${process.argv[3] ?? ''}</text>${keyLines.map((t, i) => `<text x="${m.l}" y="${42 + 15 * i}">${t}</text>`).join('')}</svg>`
await sharp(Buffer.from(svg)).png().toFile(outDir + '/pinball-take-speed' + (process.argv[4] ? '-' + A + '-' + B : '') + '.png')
await server.close()

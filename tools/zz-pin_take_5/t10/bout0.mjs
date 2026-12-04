// SCRATCH: the bout's ground, in the sim alone
import { createServer } from 'vite'
import { makeSim } from '/home/user/workspace/film/pipeline/change002/pinball-sim.mjs'
import { bout } from '/home/user/workspace/film/pipeline/change002/pinball-take-bout.mjs'
const root = '/home/user/workspace/film/out/wt-lay'
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const g = 8, R = 0.5, fps = 60
const S = makeSim(L, g, R, fps, () => L.FLIP.rest)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]), unit = (a) => [a[0] / len(a), a[1] / len(a)]
const f3 = (v) => Math.round(v * 1000) / 1000
const root1 = (f, lo, hi) => { let a = f(lo); for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, b = f(m); if ((a <= 0) === (b <= 0)) { lo = m; a = b } else hi = m } return (lo + hi) / 2 }
const mk = () => ({ L, S, P: { full: 36, kickCone: 80 }, g, fps, R, legs: [], causes: [], notes: [], name: () => {}, sub, len, unit, root1, f3 })
const at = { t: 530.868 / 60, th: 137.192 / 57.29577951308232, c: L.holdOf('corporate.revolving').c, r: 0.75, sense: 1, z: 0, id: 'corporate.revolving', k: 2 }
const tryIt = (rounds, quiet) => { const H = mk(); try { const o = bout(H, at, { boutRounds: rounds }); if (!quiet) for (const n of H.notes) console.log(n.join(' ')); return o } catch (e) { if (!quiet) console.log('NO:', e.message); return null } }
export { tryIt, at, server }
if (process.argv[2] === 'scan') {
  const door = at.c, r = 0.75, deg = 57.29577951308232
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  const th0 = process.argv[4] ? +process.argv[4] / deg : at.th
  const on = process.argv[3] ?? 'corporate.sling.right'
  const face = L.table.slings.find((x) => x.id === on)
  const skip = S.thing(0, 'corporate.revolving')
  // A: let go after d degrees round at full
  for (let d = 20; d < 360; d += 5) {
    const th = th0 + d / deg
    const X = [door[0] + r * Math.cos(th), door[1] + r * Math.sin(th)]
    const v = [-Math.sin(th) * 36, Math.cos(th) * 36]
    const h = S.fly(X, v, 0, 0, 1, skip)
    if (!h || h.th.id !== on) { if (h && d % 20 === 0) console.log('A', d, 'at', f3(((th * deg) % 360 + 360) % 360), 'meets', h.th.id); continue }
    const along = sub(face.c, face.a)
    const share = dot(sub(h.p, face.a), along) / dot(along, along)
    const row = []
    const nA = Math.atan2(h.n[1], h.n[0])
    for (let off = -70; off <= 70; off += 10) {
      const a = nA + off / deg
      const w = [Math.cos(a), Math.sin(a)]
      // straight line (slope left out for the scan): where it first meets the circle
      const rel = sub(h.p, door), b = dot(rel, w), c = dot(rel, rel) - r * r, disc = b * b - c
      if (disc < 0) continue
      const s1 = -b - Math.sqrt(disc)
      if (s1 < 0) continue
      const C = [h.p[0] + w[0] * s1, h.p[1] + w[1] * s1]
      const thC = Math.atan2(C[1] - door[1], C[0] - door[0])
      const against = -dot(w, [-Math.sin(thC), Math.cos(thC)])
      const hb = S.fly(h.p, [w[0] * 36, w[1] * 36], 0, 0, s1 / 36 - 1 / 480, S.thing(0, on))
      row.push(off + ': ' + f3(s1) + ' balls, ' + f3(s1 / 0.6) + '-' + f3(s1 / 0.3) + 'f, at ' + f3((thC * deg + 360) % 360) + ' against ' + f3(against) + (hb ? ' STRIKES ' + hb.th.id : ''))
    }
    console.log('A', d, 'let go at', f3(((th * deg) % 360 + 360) % 360), 'balls round', f3(d / deg * r), 'frames round at 0.5-1, 0.75-1, 1:', f3(2 * d / deg * r / 54 * 60), f3(2 * d / deg * r / 63 * 60), f3(d / deg * r / 36 * 60), 'flight balls', f3(len(sub(h.p, X))), 'frames', f3(h.T * 60), 'share', f3(share), 'off square', f3(Math.acos(Math.min(1, -dot(unit(h.v), h.n))) * deg), '\n    B', row.join(' | '))
  }
  await server.close()
}

if (process.argv[2] === 'seq') {
  // node bout0.mjs seq '<json rounds>' : each round may hold offs: [lo, hi, step] to list the kicks
  const rounds = JSON.parse(process.argv[3])
  const done = []
  for (const q of rounds) {
    if (q.offs) {
      for (let off = q.offs[0]; off <= q.offs[1]; off += q.offs[2]) { const o = tryIt([...done, { ...q, off, headOn: -9 }], true); const x = o?.rounds[done.length]; console.log('  off', off, x ? 'share ' + f3(x.sling.share) + ' kick ' + f3(x.sling.pace / 36) + ' catch at ' + f3((x.catch.th * 57.29577951308232 + 360) % 360) + ' against ' + f3(x.catch.against) : 'no') }
      if (!tryIt([...done, { ...q, off: q.offs[0], headOn: -9 }], true)) tryIt([...done, { ...q, off: q.offs[0], headOn: -9 }])
    }
    done.push(q)
  }
  tryIt(done)
  await server.close()
}

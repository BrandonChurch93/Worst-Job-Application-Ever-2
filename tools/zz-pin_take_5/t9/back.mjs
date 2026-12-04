// SCRATCH: the backhand's ground. The two short ways between the revolving door's circle and the left Corporate slingshot: how long they can be.
import { createServer } from 'vite'
import { makeSim } from '/home/user/workspace/film/pipeline/change002/pinball-sim.mjs'
const root = '/home/user/workspace/film/out/wt-lay'
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const g = 8, R = 0.5, fps = 60, full = 36, cone = 80
const S = makeSim(L, g, R, fps, () => L.FLIP.rest)
const door = L.holdOf('corporate.revolving').c, r = 0.75
const sl = L.table.slings.find((s) => s.id === 'corporate.sling.left')
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]), dot = (a, b) => a[0] * b[0] + a[1] * b[1]
const along = [(sl.c[0] - sl.a[0]) / len(sub(sl.c, sl.a)), (sl.c[1] - sl.a[1]) / len(sub(sl.c, sl.a))]
const n = [along[1], -along[0]]
const deg = 180 / Math.PI
const f = (x) => x.toFixed(3)
console.log('slingshot face square', n.map(f), 'length', f(len(sub(sl.c, sl.a))))
// leg A: thrown along the circle (+ sense) from th at speed v
const legA = (thDeg, v) => {
  const th = thDeg / deg
  const X = [door[0] + r * Math.cos(th), door[1] + r * Math.sin(th)]
  const w = [-Math.sin(th) * v, Math.cos(th) * v]
  const h = S.fly(X, w, 0, 0, 1, null)
  if (!h) return null
  const u = dot(sub(h.p, sl.a), along) / len(sub(sl.c, sl.a))
  return { X, w, h, id: h.th.id, kind: h.th.kind, u, T: h.T * fps, d: len(sub(h.p, X)), off: Math.acos(Math.min(1, -dot(h.v, h.n) / len(h.v))) * deg }
}
for (const v of [36, 24]) for (let th = 60; th <= 130; th += 5) { const a = legA(th, v); console.log('A: thrown at degrees', th, 'speed', v, a ? ['meets', a.id, 'share of face', f(a.u), 'balls', f(a.d), 'frames', f(a.T), 'degrees off its square', f(a.off), 'at', a.h.p.map(f)].join(' ') : 'meets nothing') }
// leg B: kicked from F at degrees off the square (+ = turned towards down the page), speed v, to the door's circle
const legB = (F, offDeg, v) => {
  const a = Math.atan2(n[1], n[0]) + offDeg / deg
  const w = [Math.cos(a) * v, Math.sin(a) * v]
  const at = (u) => [F[0] + w[0] * u, F[1] + w[1] * u + 0.5 * g * u * u]
  let T = null
  for (let u = 0; u < 1; u += 1 / (fps * 64)) if (len(sub(at(u), door)) <= r) { T = u; break }
  if (T === null) return null
  const h = S.fly(F, w, 0, 0, T, S.thing(0, 'corporate.sling.left'))
  const C = at(T)
  const thC = Math.atan2(C[1] - door[1], C[0] - door[0])
  const vC = [w[0], w[1] + g * T]
  const tan = [-Math.sin(thC), Math.cos(thC)]
  return { T: T * fps, C, thC: ((thC * deg) + 360) % 360, d: len(sub(C, F)), hit: h ? h.th.id : null, alongTurn: dot(vC, tan) / len(vC), inward: -dot(vC, [Math.cos(thC), Math.sin(thC)]) / len(vC) }
}
for (const u of [0.1, 0.3, 0.5, 0.7, 0.9]) {
  const F = [sl.a[0] + (sl.c[0] - sl.a[0]) * u + n[0] * R, sl.a[1] + (sl.c[1] - sl.a[1]) * u + n[1] * R]
  for (let off = -80; off <= 80; off += 10) { const b = legB(F, off, 36); if (b) console.log('B: from share', u, 'at', F.map(f), 'degrees off square', off, 'meets the circle at degrees', f(b.thC), 'balls', f(b.d), 'frames at full', f(b.T), 'part of his way along the turning', f(b.alongTurn), 'inward', f(b.inward), b.hit ? 'BUT strikes ' + b.hit : '') }
}
await server.close()

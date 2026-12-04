// SCRATCH: the steel ball through pin_pose_1's view as laid (31a17d17), frames 506 to 526; optional other speed home.
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'
const root = '/home/user/workspace/film/out/wt-lay'
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const late = await server.ssrLoadModule('/src/scenes/pinball/kit/lens/late.ts')
const tk = await server.ssrLoadModule('/src/scenes/pinball/kit/lens/take.ts')
const math = await server.ssrLoadModule('/src/scenes/pinball/kit/lens/math.ts')
const take = JSON.parse(readFileSync(root + '/src/scenes/pinball/take.json', 'utf8'))
const g = 8, floor = -3
const st = take.steel[0]
const blowT = st.legs[1].t, P0 = st.legs[1].p, V0 = st.legs[1].v
const mouth = st.legs[0].p
const speedNow = Math.hypot(...V0)
const hero = (t) => { let l = take.legs[0]; for (const x of take.legs) if (x.t <= t + 1e-12) l = x; const u = t - l.t; const a = l.acc ?? [0, 0]; return [l.p[0] + l.v[0] * u + 0.5 * a[0] * u * u, l.p[1] + l.v[1] * u + 0.5 * a[1] * u * u] }
// the roll home at a given speed (as the generator's roll(): from P0 to the mouth with |v0| = speed under the slope)
const rollHome = (speed) => { let lo = 0.01, hi = 3; const f = (T) => Math.hypot((mouth[0] - P0[0]) / T, (mouth[1] - P0[1]) / T - 0.5 * g * T) - speed; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m } const T = (lo + hi) / 2; return { T, v: [(mouth[0] - P0[0]) / T, (mouth[1] - P0[1]) / T - 0.5 * g * T] } }
const steelAt = (t, r) => { if (t < blowT) { const l = st.legs[0]; const u = t - l.t; return [l.p[0] + l.v[0] * u, l.p[1] + l.v[1] * u + 0.5 * g * u * u] } const u = t - blowT; if (u > r.T) return null; return [P0[0] + r.v[0] * u, P0[1] + r.v[1] * u + 0.5 * g * u * u] }
const W = 1920, H = 1080
const view = (n) => late.lateViewAt(tk.take, n)
const see = (n, p) => { const q = math.seen(view(n), [p[0], p[1], floor + 0.5]); return { x: q.x * W, y: q.y * H, wide: q.ball * H, ahead: q.ahead } }
export { server, late, tk, math, take, rollHome, steelAt, see, view, speedNow, blowT, hero, W, H, P0, mouth, floor }
if (process.argv[1].endsWith('s1.mjs')) {
  console.log('the view on 510:', JSON.stringify(view(510)).slice(0, 200))
  const now = rollHome(speedNow)
  console.log('speed home now', speedNow.toFixed(3), 'frames home', (now.T * 60).toFixed(3), 'check v', now.v.map((x) => x.toFixed(4)), 'take', st.legs[1].v)
  for (let n = 506; n <= 526; n++) { const s = steelAt(n / 60, now); const h = see(n, hero(n / 60)); if (!s) { console.log(n, 'steel home; he at', h.x.toFixed(0), h.y.toFixed(0)); continue } const q = see(n, s); console.log(n, 'steel middle', q.x.toFixed(1), q.y.toFixed(1), 'wide', q.wide.toFixed(1), 'its right rim', (q.x + q.wide / 2).toFixed(1), '| he', h.x.toFixed(1), h.y.toFixed(1), 'wide', h.wide.toFixed(1)) }
  await server.close()
}

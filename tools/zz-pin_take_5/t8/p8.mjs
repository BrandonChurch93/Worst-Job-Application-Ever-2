// SCRATCH: way gone in each frame (the path's length from n-1 to n in 32 parts), not the chord, from the lay's own path.
import { createServer } from 'vite'
const root0 = '/home/user/workspace/film/'
const root = '/home/user/workspace/film/out/wt-lay'
const dir = root0 + process.argv[2]
const redirect = { name: 't8-take', enforce: 'pre', resolveId(id, from) { if (id.endsWith('take.json') && from && from.endsWith('kit/path.ts')) return dir + '/take.json' } }
const server = await createServer({ plugins: [redirect], root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const path = await server.ssrLoadModule('/src/scenes/pinball/kit/path.ts')
const T = path.take
const at = (n) => path.ballAt(n)
const namesOn = {}
for (const x of T.names) (namesOn[x.n] ??= []).push(x.name + (x.kind === 'blow' ? '' : ' (' + x.kind + ')') + ' ' + (x.t * 60).toFixed(2))
const K = 32
const way = (n) => { let s = 0, p = at(n - 1); for (let i = 1; i <= K; i++) { const q = at(n - 1 + i / K); s += Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z); p = q } return s }
const [a, b] = process.argv.slice(3).map(Number)
if (a) { for (let n = a; n <= b; n++) { const q = at(n), p = at(n - 1); console.log(`${n} way ${way(n).toFixed(3)} (chord ${Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z).toFixed(3)}) | at the frame ${q.speed.toFixed(2)} a second: across ${q.vx.toFixed(2)}, down the page ${q.vy.toFixed(2)}, up ${q.vz.toFixed(2)} | ${q.st} ${q.x.toFixed(2)}, ${q.y.toFixed(2)}, floor ${q.z.toFixed(3)}${namesOn[n] ? ' | ' + namesOn[n].join('; ') : ''}`) } }
else {
  const all = []
  for (let n = 1; n <= T.length; n++) all.push({ n, s: way(n), st: at(n).st })
  let run = null; const runs = []
  for (const x of all.filter((x) => x.s < 0.25)) { if (run && x.n === run.b + 1) { run.b = x.n; if (x.s < run.min) { run.min = x.s; run.at = x.n } run.st.add(x.st) } else { run = { a: x.n, b: x.n, min: x.s, at: x.n, st: new Set([x.st]) }; runs.push(run) } }
  for (const r of runs) console.log('way under 0.25 a frame on', r.a, 'to', r.b, 'least', r.min.toFixed(3), 'on', r.at, 'states', [...r.st].join(','), '| names there:', Object.keys(namesOn).filter((n) => n >= r.a - 1 && n <= r.b + 1).map((n) => namesOn[n].join(';')).join(' | ').slice(0, 330))
}
await server.close()

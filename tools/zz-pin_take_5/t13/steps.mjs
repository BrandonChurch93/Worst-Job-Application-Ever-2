// Scratch reader, in no pass: his step on the table between the film's pictures (the even n) over a stretch of the laid take, with the names that
// lie on each picture, and a mark where the step falls though no blow lies on that picture or the two before it.
// Use, from the film's root: FINDROOT=$PWD node tools/zz-pin_take_5/t13/steps.mjs <first n> <last n>
import { createServer } from 'vite'
const root = process.env.FINDROOT ?? process.cwd()
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const T = await server.ssrLoadModule('/src/scenes/pinball/kit/path.ts')
const n0 = Number(process.argv[2]), n1 = Number(process.argv[3])
const names = T.take.names
let before = null, last = null
for (let n = n0; n <= n1; n += 2) {
  const b = T.ballAt(n)
  const here = names.filter((x) => x.n === n || x.n === n - 1).map((x) => x.name + (x.kind === 'blow' ? '!' : ''))
  const blow = names.some((x) => x.kind === 'blow' && x.n <= n && x.n >= n - 5)
  const step = last ? Math.hypot(b.x - last.x, b.y - last.y, b.z - last.z) : 0
  const fell = before !== null && step < before - 0.02 && !blow
  console.log(String(n).padStart(4), b.x.toFixed(2).padStart(6), b.y.toFixed(2).padStart(6), b.z.toFixed(2).padStart(5), 'step', step.toFixed(3), 'clock', T.rateAt(n).toFixed(2), fell ? 'FELL' : '    ', here.join(' '))
  before = last ? step : null
  last = b
}
await server.close()

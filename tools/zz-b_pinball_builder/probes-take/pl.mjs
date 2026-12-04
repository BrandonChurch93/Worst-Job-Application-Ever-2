import { createServer } from 'vite'
const server = await createServer({ root: '.', configFile: './vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error' })
const T = await server.ssrLoadModule('/src/scenes/pinball/kit/path.ts')
for (const n of [14, 20, 38, 60, 70, 71, 72, 100, 149, 150, 151, 152, 152.5, 152.75, 153, 154]) { const b = T.ballAt(n); console.log(n, b.y.toFixed(4), b.speed.toFixed(3), b.st, 'tip', T.trackAt('plunger', n).toFixed(4)) }
await server.close()

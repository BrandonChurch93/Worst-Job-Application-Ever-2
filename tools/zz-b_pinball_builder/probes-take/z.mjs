import { createServer } from 'vite'
const root = '/tmp/p1'
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const Z = await server.ssrLoadModule('/src/table/real/zone.ts')
const T = await server.ssrLoadModule('/src/scenes/pinball/kit/path.ts')
const z = Z.zone('street')
console.log('floorZ(2)', L.floorZ(2), 'zone floor balls', z.floor / L.BALL, 'zone top balls', z.top / L.BALL, 'height', z.height / L.BALL, 'TIER_Y', L.TIER_Y)
for (const n of [366, 366.5, 367, 370, 382, 383, 470, 470.625, 495.5, 566.5, 568.375]) { const b = T.ballAt(n); console.log(n, b.st, b.x.toFixed(3), b.y.toFixed(3), 'z', b.z.toFixed(3)) }
console.log(Z.localBalls(z, 8.531, 41.018, undefined), Z.localBalls(z, 8.531, 41.018, 37))
await server.close()

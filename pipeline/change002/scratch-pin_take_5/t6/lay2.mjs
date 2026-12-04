import { createServer } from 'vite'
const root = '/home/user/workspace/film'
const s = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await s.ssrLoadModule('/src/table/layout.ts')
for (const id of ['chute.office', 'chute.corporate', 'drain']) console.log(id, JSON.stringify(L.railOf(id).points))
console.log('floors', L.floorZ(0), L.floorZ(1), L.floorZ(2), 'OUTLET', JSON.stringify(L.OUTLET), 'BALL', L.BALL)
await s.close()

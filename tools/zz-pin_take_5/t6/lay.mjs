import { createServer } from 'vite'
const root = '/home/user/workspace/film'
const s = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await s.ssrLoadModule('/src/table/layout.ts')
const r = L.railOf('drain')
console.log(JSON.stringify(r.points), L.railLength(r), JSON.stringify(L.OUTLET), L.BALL)
await s.close()

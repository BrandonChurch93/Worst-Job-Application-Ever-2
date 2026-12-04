import { createServer } from 'vite'
const server = await createServer({ root: '/home/user/workspace/film', appType: 'custom', logLevel: 'silent', server: { middlewareMode: true } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
console.log(JSON.stringify(L.railOf('drain').points), 'zf', [0,1,2].map((k) => L.floorZ(k)), 'APRON_Y', L.APRON_Y, 'LAST_Y', L.LAST_Y, 'OUTLET', JSON.stringify(L.OUTLET))
console.log(JSON.stringify(L.railOf('chute.corporate').points))
await server.close()

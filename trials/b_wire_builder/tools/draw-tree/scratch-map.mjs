// scratch, never committed
import { logic } from './tools/lib/logic.mjs'
import { args } from './tools/lib/paths.mjs'
const a = args()
const { load, close } = await logic()
const c = await load('/src/config.ts')
const n = Math.round(c.filmSeconds() * c.config.film.fps)
const rows = []
for (let p = 0; p < n; p++) { const s = c.sourceFrame(p, true); if (s >= Number(a.from) && s <= Number(a.to)) rows.push([p, s]) }
for (const [p, s] of rows) console.log('MAP played', p, 'file', s)
console.log('LIST', rows.map((r) => r[0]).join(','))
await close(); process.exit(0)

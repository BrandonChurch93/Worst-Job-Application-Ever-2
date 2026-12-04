// scratch, never committed
import { logic } from './tools/lib/logic.mjs'
const { load, close } = await logic()
const c = await load('/src/config.ts')
const fps = c.config.film.fps
const n = Math.round(c.filmSeconds() * fps)
const { CUES } = await load('/src/boss/film/cues.ts')
const src = []
for (let p = 0; p < n; p++) src.push(c.sourceFrame(p, true))
const q = CUES.find((x) => x.name === 'PRESS')
const p0 = src.findIndex((s) => s >= q.frame)
const p = p0 - 10
console.log('COUNT', n, '| PRESS file', q.frame, 'played', p0, '| the frame 10 before: played', p, 'source', src[p], 'own', c.ownFrame(p), 'seed', c.ownFrame(p) + 1)
await close(); process.exit(0)

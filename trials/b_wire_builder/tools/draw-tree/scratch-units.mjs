// scratch, never committed
import { logic } from './tools/lib/logic.mjs'
const { load, close } = await logic()
const c = await load('/src/config.ts')
const fps = c.config.film.fps
let at = 0
const out = []
for (const u of c.config.film.units) { const n = Math.round(u.seconds * fps); out.push(`${u.id} ${Math.round(at)}+${n} (${Math.round(at)}..${Math.round(at) + n - 1})`); at += n }
console.log('film frames', Math.round(c.filmSeconds() * fps), '|', out.join(' | '), '| PINBALL_CARD', c.PINBALL_CARD, '| DECISION_WAIT', JSON.stringify(c.DECISION_WAIT), '| PINBALL_REST', c.PINBALL_REST)
await close()

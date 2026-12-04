// scratch, never committed
import { logic } from './tools/lib/logic.mjs'
import { config as toolsConfig } from './tools/lib/paths.mjs'
const tc = toolsConfig()
let t = 0
const tu = tc.film.units.map((u) => { const first = Math.round(t * tc.film.fps); t += u.seconds; return `${u.id} ${first}..${Math.round(t * tc.film.fps) - 1}` })
console.log('TOOLS count', Math.round(t * tc.film.fps), '|', tu.join(' | '))
const { load, close } = await logic()
const c = await load('/src/config.ts')
const fps = c.config.film.fps
const n = Math.round(c.filmSeconds() * fps)
let at = 0
console.log('SITE count', n, '|', c.config.film.units.map((u) => { const k = Math.round(u.seconds * fps); const s = `${u.id} ${Math.round(at)}..${Math.round(at) + k - 1}`; at += k; return s }).join(' | '))
const { CUES } = await load('/src/boss/film/cues.ts')
const src = []
for (let p = 0; p < n; p++) src.push(c.sourceFrame(p, true))
for (const q of CUES) {
  const p = src.findIndex((s) => s >= q.frame)
  console.log('CUE', q.name, 'file', q.frame, 'played', p, p >= 0 ? (src[p] === q.frame ? 'exact' : `source there ${src[p]}`) : '')
}
await close(); process.exit(0)

// scratch, never committed
import fs from 'node:fs'
import { logic } from './tools/lib/logic.mjs'
import { readJson, at } from './tools/lib/paths.mjs'
const order = readJson(at('src', 'film-order.json'))
if (order.fightLong.on || order.cutStep2 || order.opening !== 'scroll') throw new Error('run it with the film as the file has it: fightLong off, Step 2 in, opening scroll')
const { load, close } = await logic()
const { ScriptDriver, Stage, wholeFilmFlow } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config, stepHz } = await load('/src/config.ts')
const per = stepHz / config.film.fps
const pairs = order.fightLong.pairs
const rows = pairs.map((p, i) => ({ from: p[0], at: p[1], last: (pairs[i + 1] ? pairs[i + 1][0] : order.fightLong.until) - 1 }))
const flat = (v, path, out) => {
  if (typeof v === 'number') out.set(path, v)
  else if (Array.isArray(v)) v.forEach((x, i) => flat(x, `${path}[${i}]`, out))
  else if (v && typeof v === 'object') for (const k of Object.keys(v)) flat(v[k], path ? `${path}.${k}` : k, out)
  return out
}
const stage = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })
const state = () => flat({ page: stage.page.save(), cursor: stage.cursor.save() }, '', new Map())
const out = []
for (const r of rows) {
  stage.advance(r.last * per - stage.step)
  const a = state()
  const eventsBefore = stage.events.length
  stage.advance(per)
  const b = state()
  const dt = 1 / config.film.fps
  const moving = []
  let clocks = 0
  for (const [k, v] of b) {
    const w = a.get(k)
    if (w === undefined || w === v) continue
    const d = v - w
    if (Math.abs(d - dt) < 1e-9 || Math.abs(d - per) < 1e-9 || Math.abs(d - 1) < 1e-9) { clocks++; continue }
    moving.push({ path: k, from: w, to: v })
  }
  const born = [...b.keys()].filter((k) => !a.has(k)).length
  const gone = [...a.keys()].filter((k) => !b.has(k)).length
  const groups = new Map()
  for (const m of moving) {
    const g = m.path.replace(/\[\d+\]/g, '[]').split('.').slice(0, 3).join('.')
    const e = groups.get(g) ?? { group: g, count: 0, biggest: 0, example: m.path }
    e.count++
    if (Math.abs(m.to - m.from) > e.biggest) { e.biggest = Math.abs(m.to - m.from); e.example = m.path }
    groups.set(g, e)
  }
  out.push({ row: r, clocks, born, gone, events: stage.events.slice(eventsBefore).map((e) => e.name), groups: [...groups.values()].sort((x, y) => y.count - x.count) })
}
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1) + '\n')
for (const o of out) {
  console.log(`row ${o.row.from} (${o.row.at}), last frame ${o.row.last}: ${o.groups.reduce((s, g) => s + g.count, 0)} numbers of the stepped state still change, ${o.clocks} clocks, ${o.born} born, ${o.gone} gone, events on the next frame: ${o.events.join(', ') || 'none'}`)
  for (const g of o.groups.slice(0, 12)) console.log(`   ${g.group}: ${g.count}, biggest ${g.biggest.toFixed(3)} (${g.example})`)
}
await close()
process.exit(0)

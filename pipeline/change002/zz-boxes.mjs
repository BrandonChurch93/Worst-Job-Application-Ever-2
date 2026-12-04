import fs from 'node:fs'
import { logic } from '../../tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, filmFlow, filmOptions, ScriptDriver } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { stepHz } = await load('/src/config.ts')
const per = stepHz / 60
const GROUPS = { continue: /^continue$/, deck: /^keyboard-deck$/, keyboard: /^keyboard/, zone: /^resume-zone$/, shredder: /^resume-shredder/, strips: /^strip-/ }
const out = {}
for (const [unit, first, last, long] of [['step1', 1140, 3263, 35.4], ['step2', 3264, 4757, 24.9]]) {
  const s = new Stage({ mode: 'film', flow: filmFlow(unit).map((f) => (f.closes !== undefined ? { ...f, closes: long } : f)), pages, driver: new ScriptDriver(), film: filmOptions(unit) })
  const seen = {}
  const end = (last + 1 - first) * per
  for (let i = 0; i < end; i += per) {
    if (i > 0) s.advance(per)
    const list = []
    s.page.draw(list)
    const go = list.some((q) => q.id === 'continue')
    for (const [g, re] of Object.entries(GROUPS)) {
      const qs = list.filter((q) => re.test(q.id))
      if (!qs.length) continue
      const b = [Math.min(...qs.map((q) => q.x)), Math.min(...qs.map((q) => q.y)), Math.max(...qs.map((q) => q.x + q.w)), Math.max(...qs.map((q) => q.y + q.h))].map((n) => Math.round(n))
      const k = b.join(' ')
      const e = (seen[g] ??= { boxes: {}, union: [1e9, 1e9, -1e9, -1e9], withGo: 0, frames: 0, ids: new Set() })
      e.boxes[k] = (e.boxes[k] ?? 0) + 1
      e.union = [Math.min(e.union[0], b[0]), Math.min(e.union[1], b[1]), Math.max(e.union[2], b[2]), Math.max(e.union[3], b[3])]
      e.frames += 1
      if (go) e.withGo += 1
      for (const q of qs) e.ids.add(q.id.replace(/\d+/g, 'N'))
    }
  }
  out[unit] = Object.fromEntries(Object.entries(seen).map(([g, e]) => [g, { rest: Object.entries(e.boxes).sort((x, y) => y[1] - x[1])[0], union: e.union, frames: e.frames, withContinue: e.withGo, ids: [...e.ids].slice(0, 12) }]))
}
console.log(JSON.stringify(out, null, 1))
fs.writeFileSync('/tmp/h/boxes.json', JSON.stringify(out, null, 1))
await close()

import fs from 'node:fs'
import crypto from 'node:crypto'
const root = process.argv[2]; const on = process.argv[3] === 'on'; const out = process.argv[4]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const H = await load('/src/pages/step3/hits.ts')
H.HEARD.on = on
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const A = 4758, B = 7277
let ev = 0; const recs = []; const touches = []
for (let f = A; f <= B; f++) {
  const t = (f - A) / 60
  const fr = st.frameAt(t)
  const cam = st.page.camera('film', st.pageTimeAt(t))
  const evs = st.events.slice(ev); ev = st.events.length
  for (const e of evs) if (e.name.startsWith(H.HEARD.word + ':')) touches.push({ f, name: e.name, step: e.step, x: e.x, y: e.y })
  const rest = evs.filter((e) => !e.name.startsWith(H.HEARD.word + ':')).map((e) => [e.name, e.step, e.x, e.y])
  recs.push(crypto.createHash('sha1').update(JSON.stringify([fr.list, fr.cursor, cam, rest])).digest('hex'))
}
fs.writeFileSync(out, JSON.stringify({ recs, touches }))
console.log('frames', recs.length, 'events', ev, 'touches', touches.length)
await close()

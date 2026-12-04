import crypto from 'node:crypto'
const root = process.argv[2]; const f = Number(process.argv[3])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((f - 1 - 4758) * 4)
const base = (f - 4758) / 60
for (const s of [0, 0.25, 0.75]) {
  const t = base + s / 120
  const fr = st.frameAt(t)
  const cam = st.page.camera('film', st.pageTimeAt(t))
  const own = fr.list.filter((q) => /^(result|go)/.test(q.id))
  console.log(JSON.stringify({ s, t, pageTime: st.pageTimeAt(t), n: fr.list.length, all: crypto.createHash('sha256').update(JSON.stringify(fr.list)).digest('hex').slice(0, 12), own: crypto.createHash('sha256').update(JSON.stringify(own)).digest('hex').slice(0, 12), cam: crypto.createHash('sha256').update(JSON.stringify(cam)).digest('hex').slice(0, 12), ownList: own }))
}
await close()

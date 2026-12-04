import crypto from 'node:crypto'
const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
const all = crypto.createHash('sha256')
for (let f = a; f <= b; f++) {
  const t = (f - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const cam = st.page.camera('film', st.pageTimeAt(t))
  const one = crypto.createHash('sha256').update(JSON.stringify([fr, cam])).digest('hex').slice(0, 16)
  all.update(one)
  console.log(f + ' ' + one)
  st.advance(4)
}
console.log('ALL ' + all.digest('hex').slice(0, 16))
await close()

const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F0 = +process.argv[3], F1 = +process.argv[4]
st.advance((F0 - 4758) * 4)
const out = []
const r = (a) => a?.map((x) => +x.toFixed(2)).join(',')
for (let f = F0; f <= F1; f++) {
  for (const s of [0, 0.125, 0.25, 0.375, 0.4792]) {
    const t = (f - 4758 + s) / 60 + 0.0001 / 60
    const fr = st.frameAt(t)
    const p = st.page.camera('film', st.pageTimeAt(t)) ?? fr.view
    out.push([f, s, 'eye', r(p.eye), 'tgt', r(p.target), 'up', r(p.up), 'fov', p.fov?.toFixed(2)].join(' '))
  }
  st.advance(4)
}
console.log(out.join('\n'))
await close()

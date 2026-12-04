const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F0 = +process.argv[3], F1 = +process.argv[4]
st.advance((F0 - 4758) * 4)
let was = null
for (let F = F0; F <= F1; F++) {
  const t = (F - 4758 + 0.0001) / 60
  const v = st.page.camera('film', st.pageTimeAt(t))
  const k = [...v.eye, ...v.target, v.fov, ...(v.up ?? [0, 1, 0])]
  const d = was ? Math.max(...k.map((x, i) => Math.abs(x - was[i]))) : 0
  console.log(F, 'eye', v.eye.map((x) => x.toFixed(2)).join(','), 'target', v.target.map((x) => x.toFixed(2)).join(','), 'fov', v.fov.toFixed(3), 'step', d.toFixed(4))
  was = k
  st.advance(4)
}
await close()

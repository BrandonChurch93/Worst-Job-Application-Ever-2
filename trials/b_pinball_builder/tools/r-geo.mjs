const root = process.argv[2]; const a = Number(process.argv[3]), b = Number(process.argv[4]), step = Number(process.argv[5] || 1)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { BALL } = await load('/src/table/layout.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
let at = a - 1
for (let f = a; f <= b; f += step) {
  st.advance((f - 1 - at) * 4); at = f - 1
  const t = (f - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const v = st.page.camera('film', st.pageTimeAt(t))
  const sh = fr.list.find((x) => x.id === 'ball.clear')
  const bx = (sh.x + sh.w / 2) / BALL, by = (sh.y + sh.h / 2) / BALL, bz = (sh.z0 + sh.w / 2) / BALL
  const ex = (v.eye[0] + 960) / BALL, ey = (540 - v.eye[1]) / BALL, ez = v.eye[2] / BALL
  console.log(f, 'ball', bx.toFixed(2), by.toFixed(2), bz.toFixed(2), 'eye', ex.toFixed(2), ey.toFixed(2), ez.toFixed(2), 'eye-ball', (ex - bx).toFixed(2), (ey - by).toFixed(2), (ez - bz).toFixed(2))
}
await close()

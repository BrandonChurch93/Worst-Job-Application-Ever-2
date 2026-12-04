const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
for (let f = a; f <= b; f++) {
  const t = (f - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const cam = st.page.camera('film', st.pageTimeAt(t))
  const r = fr.list.find((s) => s.id === 'result')
  const g = fr.list.find((s) => s.id === 'go-cap')
  console.log(JSON.stringify({ f, eye: cam?.eye, tg: cam?.target, up: cam?.up, fov: cam?.fov, res: r ? [r.x, r.y, r.w, r.h, r.z0, r.z1, r.opacity ?? null, r.v ?? null] : null, go: g ? [g.z0, g.z1] : null, cur: [fr.cursor.x, fr.cursor.y, fr.cursor.z, fr.cursor.acting], page: fr.page }))
  st.advance(4)
}
await close()

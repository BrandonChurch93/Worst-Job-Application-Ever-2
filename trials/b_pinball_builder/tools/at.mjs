const root = process.argv[2]; const f = Number(process.argv[3]); const X = Number(process.argv[4]), Y = Number(process.argv[5]), R = Number(process.argv[6] || 60)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((f - 1 - 4758) * 4)
const t = (f - 4758 + 0.0001) / 60
const fr = st.frameAt(t)
const v = st.page.camera('film', st.pageTimeAt(t))
for (const s of fr.list) {
  for (const z of [s.z0 ?? 0, s.z1 ?? s.z0 ?? 0]) {
    const p = projectPage(v, s.x + (s.w ?? 0) / 2, s.y + (s.h ?? 0) / 2, z)
    if (p && Math.hypot(p.x - X, p.y - Y) < R) { console.log(s.id, s.part, s.kind, p.x.toFixed(0), p.y.toFixed(0), 'w', (s.w ?? 0).toFixed(0), 'h', (s.h ?? 0).toFixed(0), 'z', (s.z0 ?? 0).toFixed(0), (s.z1 ?? 0).toFixed(0), 'tone', s.tone); break }
  }
}
await close()

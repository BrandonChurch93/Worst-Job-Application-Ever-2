const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F = +process.argv[3], X = +process.argv[4], Y = +process.argv[5], R = +process.argv[6]
st.advance((F - 4758) * 4)
const t = (F - 4758 + 0.0001) / 60
const fr = st.frameAt(t)
const v = st.page.camera('film', st.pageTimeAt(t))
const near = []; for (const s of fr.list) if (/ball|steel|cursor/.test(s.id)) { const p = projectPage(v, s.x + (s.w ?? 0) / 2, s.y + (s.h ?? 0) / 2, s.z0 ?? 0); console.log("B", s.id, s.part, s.kind, p && Math.round(p.x), p && Math.round(p.y), Math.round(s.w ?? 0)) }
for (const s of fr.list) {
  for (const z of [s.z0 ?? 0, s.z1 ?? s.z0 ?? 0]) {
    const p = projectPage(v, s.x + (s.w ?? 0) / 2, s.y + (s.h ?? 0) / 2, z)
    if (p && Math.hypot(p.x - X, p.y - Y) < R) near.push(`${s.id} ${s.part} ${s.kind} at ${Math.round(p.x)},${Math.round(p.y)} w${Math.round((s.w ?? 0) * (p.pxPerUnit ?? 0))} z${Math.round(z)} v=${(s.v ?? []).slice(0, 6).map((n) => +n.toFixed(2))}`)
  }
}
console.log('F' + F, Object.keys(projectPage(v, 960, 4000, 0) ?? {}).join(','), '\n' + near.join('\n'))
await close()

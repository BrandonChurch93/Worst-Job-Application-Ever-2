import fs from 'node:fs'
const root = process.argv[2]; const a = Number(process.argv[4]); const b = Number(process.argv[5])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1) * 4)
const rows = []
for (let f = a; f <= b; f++) {
  for (let q = 0; q < 4; q++) {
    const t = (f + (q + 0.5) / 4) / 60
    st.frameAt(t)
    const cam = st.page.camera('film', st.pageTimeAt(t))
    rows.push(JSON.stringify({ at: f + '.' + q, cam: cam ? { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, focus: cam.focus, aperture: cam.aperture } : null }))
  }
  st.advance(4)
}
fs.writeFileSync(process.argv[3], rows.join('\n'))
await close()

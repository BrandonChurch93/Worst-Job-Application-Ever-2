const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4]); const every = Number(process.argv[5] ?? 1)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
for (let f = a; f <= b; f++) {
  if ((f - a) % every === 0) {
    const t = (f - 4758 + 0.0001) / 60
    const fr = st.frameAt(t)
    const cam = st.page.camera('film', st.pageTimeAt(t))
    const ids = fr.list.map((s) => s.id)
    const card = fr.list.find((s) => s.id === 'result')
    const d = cam ? [cam.eye[0] - cam.target[0], cam.eye[1] - cam.target[1], cam.eye[2] - cam.target[2]] : [0, 0, 1]
    const far = Math.hypot(...d)
    const cur = fr.cursor ?? fr.pointer ?? null
    console.log(JSON.stringify({ f, far: +far.toFixed(1), x: +(3062 / far).toFixed(3), lean: +(Math.atan2(Math.hypot(d[0], d[1]), d[2]) * 180 / Math.PI).toFixed(2), at: cam ? cam.target.map((v) => +v.toFixed(1)) : null, card: card ? [card.z0, card.z1] : null, n: ids.length, cur: cur ? [Math.round(cur.x), Math.round(cur.y)] : Object.keys(fr).join(',') }))
  }
  st.advance(4)
}
await close()

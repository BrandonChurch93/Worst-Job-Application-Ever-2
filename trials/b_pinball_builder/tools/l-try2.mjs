const root = '/tmp/wt-m'
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const { MOVES } = await load('/src/pages/step3/moves.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const mv = MOVES.find((m) => m.shot === 'table-lobby')
const tries = JSON.parse(process.argv[2])
const keep = {}
for (let f = 4758; f <= 5706; f++) {
  const t = (f - 4758 + 0.25) / 60
  const fr = st.frameAt(t)
  if (f < 5688 || (f - 5688) % 3 !== 0) continue
  const s = fr.list.find((x) => x.id === 'ball.clear')
  keep[f] = { t, c: [s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2], w: s.w }
}
for (const tr of tries) {
  mv.from.eye = tr[0]; mv.from.at = tr[1]; if (tr[2]) { mv.eye = tr[2]; mv.at = tr[3] }
  const row = []
  for (const f of Object.keys(keep)) {
    const { t, c, w } = keep[f]
    const v = st.page.camera('film', st.pageTimeAt(t))
    const q = projectPage(v, c[0], c[1], c[2])
    const e = projectPage(v, c[0] + w / 2, c[1], c[2])
    const up = projectPage(v, c[0], c[1], c[2] + w / 2)
    if (f === '5688' && tr === tries[0]) console.log('view keys', Object.keys(v).join(','), 'roll', v.roll)
    row.push(`${f}: ${q.x.toFixed(0)},${q.y.toFixed(0)} r${Math.hypot(e.x - q.x, e.y - q.y).toFixed(0)} up${(Math.atan2(up.x - q.x, -(up.y - q.y)) * 57.2958).toFixed(1)}`)
  }
  console.log(JSON.stringify(tr), '\n  ', row.join(' | '))
}
await close()

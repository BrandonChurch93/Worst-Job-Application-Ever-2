const root = '/tmp/wt-m'
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const { STOOP } = await load('/src/pages/step3/travel.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const tries = JSON.parse(process.argv[2]); const a = Number(process.argv[3]), b = Number(process.argv[4])
const rows = tries.map(() => [])
for (let f = 4758; f <= b; f++) {
  for (const sub of f >= a ? [0, 0.49] : [0]) {
    const t = (f - 4758 + sub) / 60
    const fr = st.frameAt(t)
    if (f < a) continue
    const s = fr.list.find((x) => x.id === 'ball.clear')
    const c = [s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2]
    tries.forEach((tr, n) => {
      Object.assign(STOOP, tr)
      const v = st.page.camera('film', st.pageTimeAt(t))
      const q = projectPage(v, c[0], c[1], c[2])
      if (sub === 0) rows[n].push([f, q])
      else { const p = rows[n][rows[n].length - 1]; p.push(Math.hypot(q.x - p[1].x, q.y - p[1].y)) }
    })
  }
}
tries.forEach((tr, n) => console.log(JSON.stringify(tr), '\n  ', rows[n].map((r) => `${r[0]}:${r[1].x.toFixed(0)},${r[1].y.toFixed(0)}/${r[2].toFixed(0)}`).join(' ')))
await close()

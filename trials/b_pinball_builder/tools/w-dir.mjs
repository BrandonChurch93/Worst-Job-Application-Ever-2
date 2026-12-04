const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const want = process.argv.slice(3).map(Number)
let was = null
for (let f = 4758; f <= Math.max(...want); f++) {
  const t = (f - 4758 + 0.25) / 60
  const fr = st.frameAt(t)
  const s = fr.list.find((x) => x.id === 'ball.clear')
  const c = s ? [s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2] : null
  if (want.includes(f) && c) {
    const v = st.page.camera('film', st.pageTimeAt(t))
    const q = projectPage(v, c[0], c[1], c[2])
    const ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((d) => { const e = projectPage(v, c[0] + d[0] * 50, c[1] + d[1] * 50, c[2] + d[2] * 50); return [(e.x - q.x).toFixed(0), (e.y - q.y).toFixed(0)].join(',') })
    console.log(f, 'ball screen', q.x.toFixed(0), q.y.toFixed(0), 'page', c.map((x) => x.toFixed(0)).join(','), 'moved', was ? c.map((x, i) => (x - was[i]).toFixed(1)).join(',') : '', '| +x,+y,+z of 50 on screen:', ax.join(' | '))
    console.log(f, 'fx ids', fr.list.filter((x) => x.id.startsWith('pinfx.') || x.id.startsWith('fx.')).map((x) => x.id).filter((x) => !x.startsWith('pinfx.mark')).slice(0, 40).join(' '))
  }
  was = c
}
await close()

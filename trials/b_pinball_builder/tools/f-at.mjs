const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const want = process.argv.slice(3).map(Number)
for (let f = 4758; f <= Math.max(...want) + 1; f++) {
  for (const sub of [0, 0.5]) {
    const t = (f - 4758 + sub) / 60
    const fr = st.frameAt(t)
    if (!want.includes(f + sub)) continue
    const s = fr.list.find((x) => x.id === 'ball.clear')
    console.log(f + sub, 'w', s.w, 'x', (s.x + s.w / 2) / s.w, 'y', (s.y + s.h / 2) / s.w, 'z', s.z0 / s.w, 'pageTime', st.pageTimeAt(t), 'film s', t)
  }
}
await close()

const root = process.argv[2]
const cuts = [5292, 5532, 5613, 5688, 5707, 5734, 5859, 6090, 6120, 6181, 6216, 6342, 6432, 6495, 6534, 6586, 6666, 6690, 6750, 6816, 6872, 6896, 6951, 7024]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let at = 4758
for (const f of cuts) {
  st.advance((f - 1 - at) * 4); at = f - 1
  const out = []
  for (const sub of [0.02, 0.27]) {
    const fr = st.frameAt((f - 4758 + sub) / 60)
    const c = fr.cursor; const h = fr.list.find((s) => s.id === 'fx.hero')
    out.push([c.face?.x, c.face?.y, c.face?.z].map((n) => n?.toFixed(3)).join(',') + ' inBall ' + c.inBall + ' hero ' + (h ? h.v.slice(0, 3).map((n) => n.toFixed(0)).join(',') : '-'))
  }
  console.log(f, out.join(' | '))
}
await close()

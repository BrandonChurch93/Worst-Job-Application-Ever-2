const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F0 = +process.argv[3], F1 = +process.argv[4]
let done = 4758
const out = { ev: [], pos: {} }
for (let F = F0; F <= F1; F++) {
  st.advance((F - done) * 4); done = F
  const t = (F - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const p = fr.list.find((s) => s.id === 'outlet-port' || s.id === 'loader-port' || s.id === 'port')
  out.pos[F] = [fr.cursor.x, fr.cursor.y, fr.cursor.acting, fr.cursor.onPage]
}
out.ev = st.eventsBetween(0, st.step).filter((e) => /vacuum/.test(e.name)).map((e) => [e.name, e.step, 4758 + e.step / 4, e.x, e.y])
console.log(JSON.stringify(out))
await close()

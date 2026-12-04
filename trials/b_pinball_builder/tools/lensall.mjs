const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F0 = +process.argv[3], F1 = +process.argv[4]
let done = 4758
const out = {}
for (let F = F0; F <= F1; F++) {
  st.advance((F - done) * 4); done = F
  const t = (F - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const v0 = st.page.camera('film', st.pageTimeAt(t))
  const b = fr.list.find((s) => s.id === 'ball.clear')
  const v = v0; out[F] = { all: v0, scroll: fr.scroll, turn: fr.turn, view: fr.view, eye: v.eye, target: v.target, fov: v.fov, up: v.up ?? [0, 1, 0], page: b ? [b.x + (b.w ?? 0) / 2, b.y + (b.h ?? 0) / 2, ((b.z0 ?? 0) + (b.z1 ?? 0)) / 2, b.w] : null }
}
console.log(JSON.stringify(out))
await close()

const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F0 = +process.argv[3], F1 = +process.argv[4]
st.advance((F0 - 4758) * 4)
const out = {}
for (let F = F0; F <= F1; F++) {
  for (let k = 0; k < 8; k++) {
    if (k === 2 || k === 4 || k === 6) st.advance(1)
    const t = (F - 4758 + k / 8 + 0.0001) / 60
    const fr = st.frameAt(t)
    out[F + ':' + k] = fr.list.filter((s) => /^(result|go)/.test(s.id)).map((s) => [s.id, s.x, s.y, s.w, s.h, s.z0, s.z1, s.tone, s.v ?? null, s.moved ?? null])
  }
  st.advance(1)
}
console.log(JSON.stringify(out))
await close()

const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const Fs = process.argv.slice(3).map(Number)
let done = 4758
const out = {}
for (const F of Fs) {
  st.advance((F - done) * 4); done = F
  const t = (F - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const { list, ...rest } = fr
  out[F] = { rest, list }
}
console.log(JSON.stringify(out, (k, v) => (typeof v === 'function' ? 'fn' : v)))
await close()

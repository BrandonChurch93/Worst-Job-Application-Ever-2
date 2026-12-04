const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F = +process.argv[3]
st.advance((F - 4758) * 4)
const fr = st.frameAt((F - 4758 + 0.0001) / 60)
console.log(JSON.stringify(fr, (k, v) => (typeof v === 'function' ? 'fn' : v instanceof Float32Array ? Array.from(v) : v)))
await close()

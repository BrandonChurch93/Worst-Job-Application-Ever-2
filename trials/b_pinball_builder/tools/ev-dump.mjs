const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const a = Number(process.argv[3]), b = Number(process.argv[4])
st.advance((b - 4758) * 4)
for (const e of st.events) { const f = 4758 + Math.floor(e.step / 4); if (f >= a && f <= b) console.log(f, e.step, e.name, e.x.toFixed(1), e.y.toFixed(1), e.hitsCursor ? 1 : 0) }
await close()

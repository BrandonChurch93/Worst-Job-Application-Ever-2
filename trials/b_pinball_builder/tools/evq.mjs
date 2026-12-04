const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let n = 0
while (!st.finished && n < 4000) { st.advance(4); n += 1 }
for (const e of st.events) if (e.step / 4 > 2200 && !e.name.startsWith('strike')) console.log(JSON.stringify({ frame: 4758 + Math.floor(e.step / 4), name: e.name, page: e.page }))
console.log(JSON.stringify({ frames: n, finished: st.finished }))
await close()

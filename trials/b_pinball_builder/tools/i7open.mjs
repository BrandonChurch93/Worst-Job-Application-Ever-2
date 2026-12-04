const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const c = st.cursor
const own = c.spent.bind(c)
let first = null, last = null, n = 0
c.spent = (since, until, out) => { if (!first) first = { step: n, frame: 4758 + n / 4, since, until, out }; last = { step: n, frame: 4758 + n / 4, since, until, out }; own(since, until, out) }
const marks = {}
for (n = 0; n <= (8040 - 4758) * 4; n++) { st.advance(1); if (last && last.step === n && [7266, 7282, 7363, 7453, 7547, 7602].includes(4758 + n / 4)) marks[4758 + n / 4] = { since: last.since, until: last.until } }
console.log(JSON.stringify({ first, last, marks }))
await close()

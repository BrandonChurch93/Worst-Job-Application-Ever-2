import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (const f of process.argv.slice(2).map(Number)) {
  const fr = st.frameAt((f - 4758 + 0.25) / 60)
  console.log(f, JSON.stringify(fr.cursor, (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v)).slice(0, 900))
  console.log('  shapes near ball:', fr.list.filter((x) => /ball|fx\.|show\.|pinfx|tube|drain/.test(x.id)).map((x) => x.id + (x.v ? '[' + x.v.slice(0, 6).map((n) => +n.toFixed(2)) + ']' : '')).join(' ').slice(0, 700))
}
await close()

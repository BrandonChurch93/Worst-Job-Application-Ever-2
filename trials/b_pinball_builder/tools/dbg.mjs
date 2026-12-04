import { args, config } from '/home/user/workspace/wjae/tools/lib/paths.mjs'
import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
while (stage.time < 20.3) stage.advance(4)
const s = stage.page.save().s
console.log(stage.page.id, s.mode, s.phase, s.t, s.said.includes('scout'), s.join ? [s.join.t, s.join.score, s.join.fx, s.join.first, s.join.home, s.join.said] : 'no join')
await close()

import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const out = []
let first = null
for (let f = 6118; f <= 6182; f++) { const fr = st.frameAt((f - 4758) / 60); const b = fr.list.find((s) => s.id === 'ball.clear'); if (!first) { first = 1; console.log('PATH ids ' + fr.list.filter((s) => /^ball\./.test(s.id)).map((s) => s.id + ' w' + s.w).join(' ') + ' cup3 ' + JSON.stringify(fr.list.find((s) => s.id === 'bumper.office.bumper.3'))) } out.push(f + ':' + ((b.x + b.w / 2 - 960) / 96).toFixed(2) + ',' + ((b.y + b.h / 2) / 96).toFixed(2) + ',' + (b.z0 / 96).toFixed(2)) }
console.log('PATH ' + out.join(' '))
await close()

import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (let f = 6100; f < 6170; f++) st.frameAt((f - 4758) / 60)
for (let k = 0; k < 8; k++) { const t = (6172 - 4758 + 0.5 * (k + 0.5) / 8) / 60; st.frameAt(t); const s = st.save(); const p = JSON.parse(JSON.stringify(s)); const ps = p.page?.s ?? p.s ?? {}; const b = (ps.machine ?? ps.mc ?? {}).balls?.[0]; console.log('TM', Object.keys(ps).slice(0,40).join(','), b && [b.mode, b.x, b.y, b.vx, b.vy].join(' '), (t * 240).toFixed(3), 'stage step', st.step, 'page s.time*240', (ps.time * 240).toFixed(3), 's.t', ps.t) }
await close()

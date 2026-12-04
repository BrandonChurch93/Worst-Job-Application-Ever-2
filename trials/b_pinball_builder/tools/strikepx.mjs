import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const out = {}
for (const f of process.argv.slice(2).map(Number)) {
  const fr = st.frameAt((f - 4758) / 60)
  const v = st.page.camera('film', (f - 4758) / 60)
  out[f] = fr.list.filter((s) => s.part === 'table-lights' && s.id.startsWith('fx.') && s.id !== 'fx.hero' && s.v && s.v.length >= 4 && s.v[0] < 0.3).map((s) => { const p = projectPage(v, s.x, s.y, s.z0 + 48); return [s.id, Math.round(p.x), Math.round(p.y), +s.v[0].toFixed(3), s.v[1], s.v[2], s.v[5] ?? null] })
}
console.log('STRIKEPX ' + JSON.stringify(out))
await close()

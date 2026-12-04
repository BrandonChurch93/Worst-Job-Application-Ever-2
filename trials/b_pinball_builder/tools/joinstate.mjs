import fs from 'node:fs'
const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const L = await logic()
const st = await L.load('/src/stage/stage.ts')
const cfg = await L.load('/src/config.ts')
const plan = await L.load('/src/pages/step3/video/plan.ts')
const pages = (await L.load('/src/pages/index.ts')).pages
const unit = plan.VIDEO.unit
const make = () => new st.Stage({ mode: 'film', flow: st.filmFlow(unit), pages, driver: new st.ScriptDriver(), film: st.filmOptions(unit) })
const seconds = cfg.config.film.units.find((u) => u.id === unit).seconds
const whole = make()
whole.advance(Math.round(seconds * cfg.stepHz))
const joins = plan.joinsOf(whole.events)
const stage = make()
const out = {}
for (const k of ['from', 'to']) {
  const step = plan.frameStep(joins[k])
  stage.advance(step - stage.step)
  out[k] = { frame: joins[k], step, hash: stage.hash(), page: JSON.parse(JSON.stringify(stage.page.save())), cursor: JSON.parse(JSON.stringify(stage.cursor.save())) }
  console.log(k, 'frame', joins[k], 'step', step, 'hash', stage.hash())
}
out.end = { step: whole.step, hash: whole.hash(), page: JSON.parse(JSON.stringify(whole.page.save())), cursor: JSON.parse(JSON.stringify(whole.cursor.save())) }; console.log('end step', whole.step, 'hash', whole.hash())
fs.writeFileSync(process.argv[3], JSON.stringify(out))
await L.close()

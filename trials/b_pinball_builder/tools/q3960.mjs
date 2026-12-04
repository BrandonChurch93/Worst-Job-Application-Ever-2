const { logic } = await import('/tmp/s-slow/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config, sourceFrame } = await load('/src/config.ts')
const { setFilmFrame } = await load('/src/boss/film/cues.ts')
const { projectPage } = await load('/src/stage/camera.ts')
let start = 0
for (const u of config.film.units) { if (u.id === 'pinball') break; start += u.seconds }
console.log('start s', start, 'start frame', Math.round(start * 60))
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (const p of [3958, 3960, 3978, 4024]) {
  setFilmFrame(sourceFrame(p, true))
  const t = p / 60 - start
  const fr = st.frameAt(t)
  const v = st.page.camera('film', t)
  const groups = {}
  for (const s of fr.list) { const k = s.id.split('.').slice(0, 2).join('.').replace(/\d+$/, '#'); groups[k] = (groups[k] ?? 0) + 1 }
  console.log(JSON.stringify({ p, src: sourceFrame(p, true), t: +t.toFixed(4), cam: fr.camera, v, n: fr.list.length, groups }))
}
await close()

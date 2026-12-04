const root = process.argv[2]
const from = +process.argv[3]
const to = +process.argv[4]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config, sourceFrame } = await load('/src/config.ts')
const { setFilmFrame } = await load('/src/boss/film/cues.ts')
let start = 0
for (const u of config.film.units) { if (u.id === 'pinball') break; start += u.seconds }
console.log('start', start)
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
setFilmFrame(sourceFrame(from, true))
for (let p = from; p <= to; p++) {
  setFilmFrame(sourceFrame(p, true))
  const fr = st.frameAt(p / 60 - start)
  console.log(p, sourceFrame(p, true), JSON.stringify(fr.cursor))
}
await close()

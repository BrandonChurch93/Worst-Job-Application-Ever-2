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
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const open = config.film.shutterDegrees / 360 / config.film.fps
const q = (v) => Math.round(v * 4) / 4
console.log('start', start, 'open', open)
setFilmFrame(sourceFrame(from, true))
for (let F = from; F <= to; F++) {
  const time = F / config.film.fps - start
  for (const N of [2, 8, 24]) {
    for (let i = 0; i < N; i++) {
      const s = (i + 0.5) / N
      setFilmFrame(sourceFrame(F, true) + s * open * config.film.fps)
      const fr = st.frameAt(time + s * open)
      const out = fr.list.filter((x) => /^(result|go)/.test(x.id)).map((x) => `${x.id}=${q(x.z1 - x.z0)}/${q(x.z0)}/${((x.z1 - x.z0) * 4).toFixed(9)}`).join(' ')
      console.log(F - from, N, i, out)
    }
  }
}
await close()

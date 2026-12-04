const root = process.argv[2]
const from = +process.argv[3]
const to = +process.argv[4]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config } = await load('/src/config.ts')
let start = 0
for (const u of config.film.units) { if (u.id === 'pinball') break; start += u.seconds }
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const open = config.film.shutterDegrees / 360 / config.film.fps
const q = (v) => Math.round(v * 4) / 4
console.log('start', start, 'open', open)
for (let F = from; F <= to; F++) {
  const time = F / config.film.fps - start
  for (const N of [2, 8, 24]) {
    for (let i = 0; i < N; i++) {
      const fr = st.frameAt(time + ((i + 0.5) / N) * open)
      const out = fr.list.filter((s) => /^(result|go)/.test(s.id)).map((s) => `${s.id}=${q(s.z1 - s.z0)}/${q(s.z0)}/${((s.z1 - s.z0) * 4).toFixed(9)}`).join(' ')
      console.log(F - from, N, i, out)
    }
  }
}
await close()

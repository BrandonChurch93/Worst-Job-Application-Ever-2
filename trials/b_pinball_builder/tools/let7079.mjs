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
console.log('start', start, 'open', open, 'shutterDegrees', config.film.shutterDegrees)
const r = (v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)
for (let F = from; F <= to; F++) {
  const time = F / config.film.fps - start
  for (let i = 0; i < 8; i++) {
    const fr = st.frameAt(time + ((i + 0.5) / 8) * open)
    const b = fr.list.find((s) => s.id === 'ball.clear')
    const c = fr.cursor
    const flat = {}
    for (const k of Object.keys(c ?? {})) { const v = c[k]; if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') flat[k] = r(v) }
    console.log(F, i, 'ball', b ? [r(b.x), r(b.y), r(b.z0)].join(',') : '-', 'v', b?.v?.map(r).join(','), 'cur', JSON.stringify(flat).slice(0, 420))
  }
}
await close()

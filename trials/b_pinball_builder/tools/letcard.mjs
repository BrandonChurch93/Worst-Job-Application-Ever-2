const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config } = await load('/src/config.ts')
let start = 0
let len = 0
for (const u of config.film.units) { if (u.id === 'pinball') { len = u.seconds; break } start += u.seconds }
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const fps = config.film.fps
const open = config.film.shutterDegrees / 360 / fps
const a = Math.round(start * fps)
const b = Math.round((start + len) * fps)
console.log('start', start, 'len', len, 'frames', a, b)
let was = ''
for (let F = a; F < b; F++) {
  const fr = st.frameAt(F / fps - start + open / 16)
  const card = fr.list.filter((x) => /^(result|go)/.test(x.id))
  const ball = fr.list.some((x) => x.id === 'ball.clear')
  const c = fr.cursor ?? {}
  const high = card.length ? Math.round(Math.max(...card.map((x) => x.z1 ?? 0))) : 0
  const now = [card.length > 0 ? 'card' : 'nocard', ball ? 'ball' : 'noball', 'inBall=' + c.inBall, 'act=' + c.acting].join(' ')
  if (now !== was) { console.log(F, F - a, now, 'cardtop', high); was = now }
}
await close()

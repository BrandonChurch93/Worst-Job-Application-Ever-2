import crypto from 'node:crypto'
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
const a = Math.round(start * fps)
const b = Math.round((start + len) * fps)
const h = (v) => crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 10)
let was = ''
for (let F = a + 2000; F < b; F++) {
  for (let q = 0; q < 4; q++) {
    const t = F / fps - start + (q + 0.5) / 4 / fps
    const fr = st.frameAt(t)
    const card = fr.list.filter((x) => /^(result|go)/.test(x.id))
    const rest = fr.list.filter((x) => !/^(result|go)/.test(x.id))
    const ball = fr.list.some((x) => x.id === 'ball.clear')
    const now = [card.length > 0 ? 'card' : 'nocard', ball ? 'ball' : 'noball'].join(' ')
    if (now !== was) { console.log('CHANGE', F, q, now); was = now }
    console.log('F', F, q, h(card), h(rest), h(fr.cursor ?? null), h(st.page.camera('film', st.pageTimeAt(t))))
  }
}
await close()

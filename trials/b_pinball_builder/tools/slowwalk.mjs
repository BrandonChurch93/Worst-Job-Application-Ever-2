import fs from 'node:fs'
import crypto from 'node:crypto'
const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config } = await load('/src/config.ts')
const md = (x) => crypto.createHash('md5').update(JSON.stringify(x)).digest('hex').slice(0, 10)
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const fps = config.film.fps
const unit = config.film.units.find((u) => u.id === 'pinball').seconds
const out = fs.createWriteStream(process.argv[3])
const last = Number(process.argv[5])
for (let R = Number(process.argv[4]); R <= last; R++) {
  for (let q = 0; q < 4; q++) {
    const t = R / fps + (q + 0.5) / 4 / fps
    const fr = st.frameAt(t)
    const o = { at: R + '.' + q, n: fr.list.length, list: md(fr.list), keys: {} }
    for (const k of Object.keys(fr)) if (k !== 'list') o.keys[k] = md(fr[k])
    const card = fr.list.filter((x) => /^(result|go)/.test(x.id))
    o.card = md(card)
    o.cardN = card.length
    o.cap = card.filter((x) => /cap/.test(x.id)).map((x) => [x.id, x.y, x.h, x.z1])
    const ball = fr.list.find((x) => x.id === 'ball.clear')
    o.ball = ball ? [ball.x, ball.y, md(ball)] : null
    o.rest = md(fr.list.filter((x) => !/^(result|go)/.test(x.id) && !/^(cursor|fx\.|pfx|ball)/.test(x.id)))
    o.cur = md(fr.list.filter((x) => /^cursor/.test(x.id)))
    out.write(JSON.stringify(o) + '\n')
  }
}
out.end()
console.log('unit seconds', unit, 'frames', Math.round(unit * fps), 'finished', st.finished)
await close()

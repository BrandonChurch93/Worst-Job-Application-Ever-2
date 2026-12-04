const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config } = await load('/src/config.ts')
const { FADE } = await load('/src/pages/step3/spent.ts')
const mk = () => new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
FADE.on = 0
const a = mk()
FADE.on = 1
const b = mk()
const fps = config.film.fps
const seen = {}
let steps = 0
let other = 0
for (let R = Number(process.argv[3]); R <= Number(process.argv[4]); R++) {
  for (let q = 0; q < 4; q++) {
    const t = R / fps + (q + 0.5) / 4 / fps
    FADE.on = 0
    const x = a.frameAt(t)
    FADE.on = 1
    const y = b.frameAt(t)
    steps++
    const rest = (f) => JSON.stringify(Object.fromEntries(Object.entries(f).filter(([k]) => k !== 'list')))
    if (rest(x) !== rest(y)) other++
    if (x.list.length !== y.list.length) other++
    for (let i = 0; i < x.list.length; i++) {
      const p = x.list[i]
      const o = y.list[i]
      if (JSON.stringify(p) === JSON.stringify(o)) continue
      const { v: pv, ...pr } = p
      const { v: ov, ...or } = o ?? {}
      const idx = JSON.stringify(pr) !== JSON.stringify(or) ? 'fields' : (pv ?? []).map((n, k) => (n !== (ov ?? [])[k] ? k : -1)).filter((k) => k >= 0).join(',')
      const key = p.id + ' v[' + idx + ']'
      seen[key] ??= { first: R + '.' + q, last: '', n: 0, was: pv?.[8], now: ov?.[8] }
      seen[key].last = R + '.' + q
      seen[key].n++
    }
  }
}
FADE.on = 0
console.log('steps', steps, 'steps with any other difference', other)
console.log(JSON.stringify(seen))
await close()

const root = process.argv[2]; const subs = (process.argv[5] ?? '0.125,0.375').split(',').map(Number)
const a = Number(process.argv[3]), b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
const flat = (o, p = '', out = {}) => { for (const [k, v] of Object.entries(o ?? {})) { if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, p + k + '.', out); else out[p + k] = typeof v === 'number' ? +v.toFixed(3) : JSON.stringify(v) } return out }
let prev = null
for (let f = a; f <= b; f++) for (const sub of subs) {
  const fr = st.frameAt((f - 4758 + sub) / 60)
  const c = flat(fr.cursor)
  if (!prev) console.log(f, sub, JSON.stringify(c))
  else { const d = {}; for (const k of Object.keys(c)) if (c[k] !== prev[k] && !(typeof c[k] === 'number' && Math.abs(c[k] - prev[k]) < 0.02)) d[k] = [prev[k], c[k]]; console.log(f, sub, JSON.stringify(d)) }
  prev = c
}
await close()

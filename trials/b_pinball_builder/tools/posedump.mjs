import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const [a, b, sub] = process.argv.slice(2).map(Number)
const r = (x) => (typeof x === 'number' ? +x.toFixed(3) : x)
for (let f = a; f <= b; f++) for (let k = 0; k < sub; k++) {
  const fr = st.frameAt((f - 4758 + (k + 0.5) / sub) / 60)
  const c = fr.cursor
  if (f === a && k === 0) console.log('cursor keys', Object.keys(c).join(','))
  console.log(f, k, 'lean', r(c.lean), 'spin', r(c.spin), 'squash', r(c.squash), 'x', r(c.x), 'y', r(c.y), 'face', JSON.stringify(c.face && Object.values(c.face).map(r)))
}
await close()

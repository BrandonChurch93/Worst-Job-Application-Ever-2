import { logic } from '../../tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, filmFlow, filmOptions, ScriptDriver } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { stepHz } = await load('/src/config.ts')
const s = new Stage({ mode: 'film', flow: filmFlow('step2').map((f) => (f.closes !== undefined ? { ...f, closes: 24.9 } : f)), pages, driver: new ScriptDriver(), film: filmOptions('step2') })
for (const f of [4468, 4500, 4570, 4600, 4612, 4632, 4650, 4700]) {
  s.advance(Math.round(((f - 3264) / 60) * stepHz) - s.step)
  const c = s.cursor.save()
  console.log(f, 'drag', c.drag, 'stride', c.stride, 'acting', c.acting, Object.keys(c).length)
}
await close()
process.exit(0)

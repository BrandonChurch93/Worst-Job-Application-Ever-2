import { logic } from '../../tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, filmFlow, filmOptions, ScriptDriver } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const s = new Stage({ mode: 'film', flow: filmFlow('step2').map((f) => (f.closes !== undefined ? { ...f, closes: 24.9 } : f)), pages, driver: new ScriptDriver(), film: filmOptions('step2') })
const at = []
s.advance((3990 - 3264) * 4)
let way = 0
let p = s.cursor.pose()
while (s.step < (4030 - 3264) * 4) {
  s.advance(1)
  const q = s.cursor.pose()
  way += Math.hypot(q.x - p.x, q.y - p.y)
  p = q
  if (s.step % 8 === 0 && s.step >= (4002 - 3264) * 4 && s.step <= (4016 - 3264) * 4) at.push(`${3264 + s.step / 4}:${q.x.toFixed(0)},${q.y.toFixed(0)},z${q.z.toFixed(0)}`)
}
s.advance((4757 - 3264) * 4 - s.step)
await close()
console.log('EV', s.events.length, 'way', way.toFixed(1), s.events.filter((e) => e.step > (3990 - 3264) * 4 && e.step < (4030 - 3264) * 4).map((e) => `${e.name}@${3264 + e.step / 4}`).join(' '))
console.log('AT', at.join(' '))

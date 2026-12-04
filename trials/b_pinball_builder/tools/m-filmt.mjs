import { logic } from '/tmp/wt-m/tools/lib/logic.mjs'
const { load, close } = await logic()
const { filmOf, sceneOf } = await load('/src/pages/step3/clock.ts')
for (const c of [0.7, 4.35, 5.3, 9.3, 11.55, 12.95, 13.265, 14.46, 16.55, 20.4, 20.9, 21.92, 22.5, 25.9, 27.4, 28.45, 29.095, 29.97, 31.8, 33.2, 34.3, 35.23, 35.63, 36.55, 37.76]) {
  const f = filmOf(c) * 60
  console.log(c, 'film s', filmOf(c).toFixed(4), 'frame', (4758 + f).toFixed(3), 'scene time of the whole frame', sceneOf(Math.round(f) / 60).toFixed(5))
}
await close()

const root = '/home/user/workspace/wjae'
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const c = await load('/src/pages/step3/clock.ts')
for (const f of [5530,5540,5541,5542,5546,5547,5548]) console.log(f, c.sceneOf((f-4758)/60).toFixed(4))
console.log('filmOf(10.45)', c.filmOf(10.45), 'frame', 4758 + 60*c.filmOf(10.45))
await close()

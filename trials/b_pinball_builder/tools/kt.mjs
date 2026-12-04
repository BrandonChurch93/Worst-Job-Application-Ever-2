const root = '/home/user/workspace/wjae'
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const m = await load('/src/pages/step3/moves.ts')
const c = await load('/src/pages/step3/clock.ts')
console.log('keyTime', m.keyTime('table-wide'), 'frame', 4758 + 60 * m.keyTime('table-wide'), 'cut film', c.filmOf(5.3), c.filmOf(9.3))
await close()

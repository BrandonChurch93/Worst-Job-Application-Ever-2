import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const m = await load('/src/table/layout.ts')
const h = m.railOf('highway'), sp = m.railOf('spiral')
const L = m.railLength(h)
console.log('highway length', L.toFixed(3), 'spiral length', m.railLength(sp).toFixed(3))
for (const g of [L - 2, L - 1, L - 0.5, L]) { const p = m.railAt(h, g); console.log('h', g.toFixed(2), p.x.toFixed(3), p.y.toFixed(3), p.z.toFixed(3)) }
for (const g of [0, 0.5, 1, 2, 3, 4.7]) { const p = m.railAt(sp, g); console.log('s', g.toFixed(2), p.x.toFixed(3), p.y.toFixed(3), p.z.toFixed(3)) }
await close()

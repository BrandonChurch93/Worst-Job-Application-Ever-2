import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
console.log(JSON.stringify(L.table).slice(0, 400))
console.log('APRON_Y', L.APRON_Y, 'LAST_Y', L.LAST_Y, 'PAGE_H', L.PAGE_H, 'floorZ2', L.floorZ(2), 'TH', L.TH)
const near = L.solids ? (typeof L.solids === 'function' ? L.solids() : L.solids) : []
const list = Array.isArray(near) ? near : []
console.log('solids', list.length)
for (const s of list) { const j = JSON.stringify(s); if (/street/.test(j)) console.log(j.slice(0, 220)) }
await close()

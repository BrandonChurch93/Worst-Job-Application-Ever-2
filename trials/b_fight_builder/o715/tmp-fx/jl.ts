import { fightContacts } from '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/fight/choreo'
import { PARRIES } from '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/fight/parries'
import { BLOWS } from '/home/user/workspace/wja-scratch/c8/fight-join/src/cursor/film/blows'
const c = fightContacts() as any[]
console.log(JSON.stringify(c.slice(0, 2)))
let most = 0
for (const b of [...BLOWS as any[], ...PARRIES as any[]]) { const m = c.find((k) => k.frame === b.frame && Math.hypot(k.x - b.x, k.y - b.y) < 40); if (!m) { console.log('none', b.frame); continue } const d = Math.hypot(m.x - b.x, m.y - b.y, m.z - b.z); most = Math.max(most, d); if (d > 1) console.log(b.frame, b.what ?? b.kind, 'table', b.x, b.y, b.z, 'pose', m.x.toFixed(1), m.y.toFixed(1), m.z.toFixed(1)) }
console.log('most', most.toFixed(1))

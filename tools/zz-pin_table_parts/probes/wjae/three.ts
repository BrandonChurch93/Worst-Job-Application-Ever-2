// Scratch probe (never wired): three steel balls handed to the kit at once: the shapes that come onto the list for them.
import { partsAt, tableShapes, STEEL, steelLitSide } from '../kit/table-parts'
import { BALL } from '../../../table/layout'
const n = Number(process.argv[2])
const s = partsAt(n) as any
const one = s.steel[0] ?? { x: 7, y: 42.6, z: 0.5 }
const three = [one, { ...one, x: one.x + 1.5 }, { ...one, x: one.x + 3, y: one.y + 1 }]
const list = tableShapes({ ...s, steel: three }) as any[]
console.log('handed', three.length, '| on the list:', list.filter((x) => x.kind === 'ball').map((x) => `${x.id} ${((x.x + x.w / 2) / BALL).toFixed(2)},${((x.y + x.h / 2) / BALL).toFixed(2)}`).join(' | '), '| the kit makes at most', STEEL.of, '| stands in:', list.filter((x) => x.part === STEEL.part).map((x) => x.id).join(','))
for (const p of three) { const v = steelLitSide(p.x * BALL, p.y * BALL); console.log('lit side at', p.x.toFixed(2), p.y.toFixed(2), v.x.toFixed(2), v.y.toFixed(2), v.z.toFixed(2)) }

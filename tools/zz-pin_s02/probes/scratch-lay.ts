import { FLIP, FLIP_REACH, TIER_Y, floorZ, table, MID } from './src/table/layout'
import { trackAt } from './src/scenes/pinball/kit/path'
console.log('TIER_Y', TIER_Y, 'MID', MID, 'FLIP', JSON.stringify(FLIP), 'reach', FLIP_REACH, 'floors', floorZ(1), floorZ(2))
for (const f of table.flippers) { const a = (trackAt(`flipper.${f.index}`, 300) * Math.PI) / 180; const dir = f.side === 'left' ? 1 : -1; console.log(f.id, f.index, f.tier, f.side, f.pivot, 'angle', trackAt(`flipper.${f.index}`, 300), 'tip', (f.pivot[0] + dir * FLIP_REACH * Math.cos(a)).toFixed(2), (f.pivot[1] + FLIP_REACH * Math.sin(a)).toFixed(2)) }
for (const s of table.slings) if (s.tier === 2) console.log(s.id, s.a, s.b, s.c)
console.log(table.models.filter((m) => /firehouse/.test(m.id)).map((m) => JSON.stringify(m).slice(0, 400)).join('\n'))
console.log(table.holds.filter((h: any) => /firehouse/.test(h.id)).map((m) => JSON.stringify(m).slice(0, 300)).join('\n'))

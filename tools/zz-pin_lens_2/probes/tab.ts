import { TIER_Y, floorZ, table, BALL } from '/home/user/workspace/base/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const t: any = table
for (const k of Object.keys(t)) { const v = t[k]; console.log(k, Array.isArray(v) ? v.length : typeof v) }
const near = (y: number) => y > Y2 - 1 && y < Y2 + 14
for (const m of t.models) if (near(m.box[1])) console.log('model', m.id, m.box.map((q: number, i: number) => (i === 1 ? q - Y2 : q).toFixed(2)).join(' '), 'h', m.h?.toFixed?.(2))
for (const k of ['rails', 'ramps', 'wires', 'walls', 'posts', 'targets']) for (const r of (t[k] ?? [])) { const s = JSON.stringify(r); if (/street|highway/.test(s)) console.log(k, s.slice(0, 400)) }

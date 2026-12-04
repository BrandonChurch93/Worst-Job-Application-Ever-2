import { TIER_Y, floorZ, table } from '/home/user/workspace/green/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
for (const r of (table as any).rails ?? []) if (/high/.test(r.id)) console.log(r.id, JSON.stringify(r.points.map((q: number[]) => [+q[0].toFixed(2), +(q[1] - Y2).toFixed(2), +((q[2] ?? G2) - G2).toFixed(2)])), JSON.stringify(r.from), JSON.stringify(r.to))

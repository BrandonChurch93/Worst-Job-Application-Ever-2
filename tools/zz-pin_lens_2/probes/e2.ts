import { TIER_Y, floorZ, table } from '/home/user/workspace/green/src/table/layout'
const Y2 = TIER_Y[2]!, cx = 10.2, cy = Y2 + 12.4
const d = (p: number[]) => Math.hypot(p[0]! - cx, p[1]! - cy)
for (const [k, v] of Object.entries(table as any)) {
  if (!Array.isArray(v) || typeof v[0] !== 'object') continue
  for (const it of v as any[]) {
    const pts: number[][] = []
    for (const key of ['a', 'b', 'c', 'pivot']) if (Array.isArray(it[key])) pts.push(it[key])
    if (it.box) { pts.push([it.box[0], it.box[1]]); pts.push([it.box[0] + it.box[2], it.box[1] + it.box[3]]); pts.push([it.box[0] + it.box[2] / 2, it.box[1] + it.box[3] / 2]) }
    if (it.points) for (const p of it.points) pts.push(p)
    const m = Math.min(...pts.map(d))
    if (m < 2.6) console.log(k, m.toFixed(2), JSON.stringify(it).replace(/(\[-?[\d.]+,)(-?[\d.]+)/g, (q, a, y) => `${a}${(Number(y) - Y2).toFixed(2)}`).slice(0, 250))
  }
}

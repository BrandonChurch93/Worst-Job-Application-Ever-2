import { legsAt, bladesAt, hullPointAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/top'
import { bossPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/act'
for (const f of [9558, 9570, 9585, 9600, 9607, 9620, 9650, 9666]) {
  const pts: number[][] = []
  for (const l of legsAt(f)) { pts.push(l.hip, l.knee, l.spike, l.foot); if ((l as any).point) pts.push((l as any).point) }
  for (const b of bladesAt(f)) pts.push(b.root, b.tip)
  for (const fw of [-165, 154, 275]) for (const le of [-49, 49]) pts.push(hullPointAt(f, fw, le, 121))
  const xs = pts.map((p) => p[0]!), ys = pts.map((p) => p[1]!)
  const b = bossPlaceAt(f)
  const far = Math.max(...pts.map((p) => Math.hypot(p[0]! - b.x, p[1]! - b.y)))
  // nearest to the finish place and westmost / northmost points
  const d = (x: number, y: number) => Math.round(Math.min(...pts.map((p) => Math.hypot(p[0]! - x, p[1]! - y))))
  console.log(f, 'boss', Math.round(b.x), Math.round(b.y), b.heading.toFixed(2), 'x', Math.round(Math.min(...xs)), Math.round(Math.max(...xs)), 'y', Math.round(Math.min(...ys)), Math.round(Math.max(...ys)), 'far', Math.round(far), 'to (567,742)', d(567, 742), 'to (1252,347)', d(1252, 347), 'to (700,330)', d(700, 330), 'to (620,480)', d(620, 480), 'to(900,300)', d(900, 300))
}

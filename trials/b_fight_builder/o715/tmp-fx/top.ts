import { fightPoseAt, fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { toPage, STAND } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/finish/acting'
import { OUTLINE, UNIT } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/cursor/contract'
import { boltAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/look1/marks'
const UP = Math.PI / 2 - 0.698
export function topAt(f: number): number {
  const p = fightPoseAt(f)!, c = Math.cos(p.lean), s = Math.sin(p.lean)
  let top = -1e9
  for (const o of OUTLINE as readonly (readonly number[])[]) {
    const dx = (o[0]! - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - o[1]!) * UNIT * p.stretch
    top = Math.max(top, toPage({ ...p, rise: 1, tip: UP }, p.hip[0] + dx * c - dy * s, p.hip[1] + dx * s + dy * c, 0).z)
  }
  for (const h of p.hands) top = Math.max(top, toPage({ ...p, rise: 1, tip: UP }, h[0], h[1], h[2]).z + 9)
  return top
}
const a = +process.argv[2]!, b = +process.argv[3]!
for (let f = a; f <= b; f++) { const pl = fightPlaceAt(f)!; const B: any = boltAt(f); const bolt = B.fly ? JSON.stringify([B.fly.a, B.fly.b].map((v: number[]) => v.map(Math.round))) : ''; console.log(f, pl.map(v => v.toFixed(0)).join(','), 'top', topAt(f).toFixed(0), bolt.slice(0, 110)) }

import { fightPoseAt, fightLiftAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { toPage } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/finish/acting'
import { slabCarry } from '/home/user/workspace/wja-scratch/c8/fight-join/src/arena/lava/slabs'
const UP = Math.PI / 2 - 0.698
function floorHigh(x: number, y: number, frame: number): number { let px = x, py = y; for (let n = 0; n < 2; n++) { const a = slabCarry(px, py, frame); px += x - a.x - 960; py += y - 540 + a.y } return slabCarry(px, py, frame).z }
// As drawn (lift taken off again): sole z and the arena's floor under it.
const rows: string[] = []
let prev = ''
for (let f = 8868; f < 9667; f++) {
  const p = fightPoseAt(f)!, l = fightLiftAt(f)
  const s = [0, 1].map(i => { const c = toPage({ ...p, rise: 1, tip: UP }, p.feet[i]![0], p.feet[i]![1], 0); return [c.z - l[i]!, floorHigh(c.x, c.y, f)] })
  const planted = s.some(v => v[0]! <= 2)
  const key = planted ? s.map(v => v[0]! <= 2 ? Math.round(v[1]! / 4) * 4 : 'air').join(',') : 'air'
  if (key !== prev) { rows.push(f + ' ' + key); prev = key }
}
console.log(rows.join(' | '))

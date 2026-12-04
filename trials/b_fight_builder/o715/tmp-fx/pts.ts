import { fightPoseAt, fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
const out: Record<string, unknown> = {}
for (let f = 9039; f <= 9100; f++) { const p = fightPoseAt(f)!
  const mid = [p.x + (p.hip[0] + 0) * 0, 0]
  out[f] = { x: p.x, hip: p.hip, lean: p.lean, hands: p.hands.map((h) => [p.x + h[0] * 1.5, h[1] * 1.5]), feet: p.feet.map((h) => [p.x + h[0] * 1.5, h[1] * 1.5]), y: p.y } }
console.log(JSON.stringify(out))

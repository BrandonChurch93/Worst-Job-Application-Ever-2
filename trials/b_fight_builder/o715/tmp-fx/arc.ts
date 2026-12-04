import { fightPoseAt, fightPlaceAt, fightLimbGapAt, fightLimbsAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
const a = Number(process.argv[2] ?? 9044), b = Number(process.argv[3] ?? 9097)
let last: number[] | null = null
for (let f = a; f <= b; f++) {
  const p = fightPoseAt(f)!, pl = fightPlaceAt(f)!
  const m = [-1.8 * Math.cos(p.lean) - 25.8 * Math.sin(p.lean), -1.8 * Math.sin(p.lean) + 25.8 * Math.cos(p.lean)]
  const c = [pl[0] + m[0] * 1.5, pl[2] + m[1] * 1.5, pl[1]]
  const step = last ? Math.hypot(c[0] - last[0], c[1] - last[1]) * 1.42 : 0
  const low = Math.min(p.feet[0][1], p.feet[1][1], p.hands[0][1], p.hands[1][1]) * 1.5
  console.log(f, 'mid', c[0].toFixed(1), c[1].toFixed(1), 'y', c[2].toFixed(0), 'step@960', step.toFixed(1), 'lean', (p.lean / Math.PI * 180).toFixed(0), 'gap', fightLimbGapAt(f)?.toFixed?.(0), 'lowest', low.toFixed(0), 'limbs', JSON.stringify(fightLimbsAt(f)).slice(0, 150))
  last = c
}

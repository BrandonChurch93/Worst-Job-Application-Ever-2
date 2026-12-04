import { fightPoseAt, fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
const [a, b] = process.argv.slice(2).map(Number)
for (let f = a!; f <= b!; f++) { const p = fightPoseAt(f)!, at = fightPlaceAt(f)!
  const tip = [p.hip[0] - 51.6 * Math.sin(p.lean) * (p.stretch ?? 1), p.hip[1] + 51.6 * Math.cos(p.lean) * (p.stretch ?? 1)]
  console.log(f, 'x', at[0].toFixed(1), 'lift', at[2].toFixed(1), 'hip', p.hip.map((v) => v.toFixed(1)).join(','), 'lean', p.lean.toFixed(3), 'tip raw', tip.map((v) => v.toFixed(1)).join(','), 'fists raw', p.hands.map((h) => h.slice(0, 2).map((v) => v.toFixed(1)).join(',')).join(' | '), 'feet raw', p.feet.map((h) => h.slice(0, 2).map((v) => v.toFixed(1)).join(',')).join(' | ')) }

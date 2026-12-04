import { fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { STAND } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/finish/acting'
const u = 70 / 19
const [lo, hi] = process.argv.slice(2).map(Number)
for (let f = lo!; f <= hi!; f++) {
  const p = fightPoseAt(f)!
  const c = Math.cos(p.lean), n = Math.sin(p.lean)
  const pt = (o: number[]): number[] => { const dx = (o[0]! - STAND.pivot[0]) * u, dy = (STAND.pivot[1] - o[1]!) * u * p.stretch; return [p.hip[0] + dx * c - dy * n, p.hip[1] + dx * n + dy * c] }
  const limb = (s: number[], h: number[]): [number, number] => [Math.atan2(h[1]! - s[1]!, h[0]! - s[0]!) * 180 / Math.PI, Math.hypot(h[0]! - s[0]!, h[1]! - s[1]!)]
  const L = [limb(pt(STAND.shoulders[0]), p.hands[0]), limb(pt(STAND.shoulders[1]), p.hands[1]), limb(pt(STAND.hips[0]), p.feet[0]), limb(pt(STAND.hips[1]), p.feet[1])]
  let gap = 999
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { let d = Math.abs(L[i]![0] - L[j]![0]) % 360; if (d > 180) d = 360 - d; gap = Math.min(gap, d) }
  const tip = pt([0, 0])
  console.log(f, 'x', p.x.toFixed(0), 'lean', (p.lean * 180 / Math.PI).toFixed(0), 'hip', p.hip.map((v) => v.toFixed(0)).join(','), 'axis', (Math.atan2(tip[1]! - p.hip[1], tip[0]! - p.hip[0]) * 180 / Math.PI).toFixed(0), '| rearArm', L[0]!.map((v) => v.toFixed(0)).join('/'), 'foreArm', L[1]!.map((v) => v.toFixed(0)).join('/'), 'rearLeg', L[2]!.map((v) => v.toFixed(0)).join('/'), 'foreLeg', L[3]!.map((v) => v.toFixed(0)).join('/'), '| least gap', gap.toFixed(0))
}

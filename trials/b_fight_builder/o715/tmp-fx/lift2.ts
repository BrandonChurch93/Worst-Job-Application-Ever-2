import { fightLiftAt, fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { floorHigh, toPage } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/finish/acting'
const UP = Math.PI / 2 - 0.698
const soles = (f: number) => { const p = fightPoseAt(f)!; return [0, 1].map(i => { const c = toPage({ ...p, rise: 1, tip: UP }, p.feet[i]![0], p.feet[i]![1], 0); return [c.z, floorHigh(c.x, c.y, f), c.x, c.y] }) }
const jumps: [number, number][] = []
let far = 0, ff = 0, planted = 0
for (let f = 8869; f < 9667; f++) {
  const a = fightLiftAt(f - 1), b = fightLiftAt(f)
  const j = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]))
  if (j > 6) jumps.push([f, j])
  for (const [z, h] of soles(f)) { if (z < 160 && z - h < 6) { planted++; } }
}
console.log('jumps > 6', jumps.map(([f, j]) => f + ':' + j.toFixed(0)).join(' '))
for (const f of [9376, 9377, 9379, 9381, 9383, 9434, 9440, 9520, 9564, 9566, 9570, 9575, 9580, 9601, 9615, 9616, 9633, 9635]) console.log(f, soles(f).map(s => s.map(v => v.toFixed(0)).join('/')).join('  '), fightLiftAt(f).map(v => v.toFixed(1)).join(' '))

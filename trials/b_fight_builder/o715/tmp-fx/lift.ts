import { fightLiftAt, fightPoseAt, fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { floorHigh, toPage } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/finish/acting'
const UP = Math.PI / 2 - 0.698
let rows: string[] = [], run: [number, number, number] | null = null
let worstUnder = 0, wf = 0
for (let f = 8868; f < 9667; f++) {
  const p = fightPoseAt(f)!; const [a, b] = fightLiftAt(f)
  const m = Math.max(Math.abs(a), Math.abs(b))
  for (let i = 0; i < 2; i++) { const c = toPage({ ...p, rise: 1, tip: UP }, p.feet[i]![0], p.feet[i]![1], 0); const h = floorHigh(c.x, c.y, f); if (c.z < 160 && h - c.z > worstUnder) { worstUnder = h - c.z; wf = f } }
  if (m > 1.5) { if (run && run[1] === f - 1) { run[1] = f; run[2] = Math.max(run[2], m) } else { if (run) rows.push(run.join(' ')); run = [f, f, m] } }
}
if (run) rows.push(run.join(' '))
console.log(rows.map(r => r.split(' ').map((v, i) => i === 2 ? (+v).toFixed(1) : v).join('-')).join('\n'))
console.log('worst under', worstUnder.toFixed(2), 'at', wf)
for (const f of [9106, 9140, 9383, 9450, 9500, 9573, 9600, 9638, 9644, 9666]) console.log(f, fightLiftAt(f).map(v => v.toFixed(1)).join(' '), fightPlaceAt(f)!.map(v => v.toFixed(0)).join(' '))

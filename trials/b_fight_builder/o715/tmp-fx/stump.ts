import { fightPoseAt, fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
let run: number[] = []
const out: string[] = []
for (let f = 8868; f <= 9666; f++) {
  const [x, y, lift] = fightPlaceAt(f)
  const d = Math.hypot(x - 1384, y - 352)
  if (d < 60) { run.push(f); out.push(`${f} (${Math.round(x)},${Math.round(y)},${Math.round(lift)}) d ${Math.round(d)}`) }
}
console.log(out.length, 'frames within 60 of stump; first', out[0], 'last', out[out.length - 1])
const seg: string[] = []; let a = run[0]!, p = run[0]!
for (const f of run.slice(1)) { if (f !== p + 1) { seg.push(`${a}-${p}`); a = f } p = f }
seg.push(`${a}-${p}`); console.log(seg.join(' '))

import { fightPlaceAt, fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
let low = 1e9, at = 0, jump = 0, jf = 0
let prev: number[] | null = null
for (let f = 8868; f < 9667; f++) { const p = fightPlaceAt(f)!; if (p[2] < low) { low = p[2]; at = f } ; if (prev) { const d = Math.hypot(p[0]-prev[0]!, p[1]-prev[1]!, p[2]-prev[2]!); if (d > jump) { jump = d; jf = f } } prev = p }
console.log('lowest lift', low.toFixed(1), 'at', at, 'fastest step', jump.toFixed(0), 'px at', jf)
for (const f of [8958, 9165, 9190, 9200, 9219, 9396, 9410, 9417]) console.log(f, fightPlaceAt(f)!.map((v) => Math.round(v)).join(' '))

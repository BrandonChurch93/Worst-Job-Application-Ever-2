import { fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
const hits: string[] = []
for (let f = 8868; f <= 9666; f++) {
  const p: any = fightPoseAt(f)
  for (const ft of p.feet) {
    const x = p.x + ft[0] * p.scale, up = ft[1] * p.scale + (p.ground ?? 0)
    const d = Math.hypot(x - 1384, p.y - 352)
    if (d < 40 && up < 30) { hits.push(`${f}:${Math.round(d)}/${Math.round(up)}`); break }
  }
}
console.log(hits.length, hits.join(' '))

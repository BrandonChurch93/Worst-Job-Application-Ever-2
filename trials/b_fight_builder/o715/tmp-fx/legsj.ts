import { fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/fight/choreo'
import { STAND } from '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/finish/acting'
import { UNIT } from '/home/user/workspace/wja-scratch/c8/fight-join/src/cursor/contract'
for (const f of process.argv.slice(2).map(Number)) {
  const p = fightPoseAt(f)!, c = Math.cos(p.lean), s = Math.sin(p.lean)
  const out = [0, 1].map((i) => {
    const h = (STAND as any).hips[i], dx = (h[0] - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - h[1]) * UNIT * p.stretch
    const hx = p.hip[0] + dx * c - dy * s, hy = p.hip[1] + dx * s + dy * c
    const ft = p.feet[i]!
    return `leg${i} hip (${hx.toFixed(0)}, ${hy.toFixed(0)}) foot (${ft[0].toFixed(0)}, ${ft[1].toFixed(0)}) d ${Math.hypot(ft[0] - hx, ft[1] + 6.5 - hy).toFixed(0)} of 40`
  })
  console.log(f, 'lean', p.lean.toFixed(2), 'hip', p.hip.map((v) => v.toFixed(0)).join(','), out.join(' | '))
}

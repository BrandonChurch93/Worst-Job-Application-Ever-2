import { fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { shoulderOf, STAND } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/cursor/stand/rig'
for (const f of process.argv.slice(2).map(Number)) {
  const p = fightPoseAt(f)!
  const a = shoulderOf(p, 0), b = shoulderOf(p, 1)
  const U = Math.hypot(b[0] - a[0], b[1] - a[1]) / (STAND.shoulders[1][0] - STAND.shoulders[0][0])
  const c = Math.cos(p.lean), n = Math.sin(p.lean)
  const out = p.hands.map((h, i) => { const dx = h[0] - a[0], dy = h[1] - a[1]; const lx = dx * c + dy * n, ly = -dx * n + dy * c; const s = shoulderOf(p, i as 0 | 1); return `hand${i} outline (${(STAND.shoulders[0][0] + lx / U).toFixed(1)}, ${(STAND.shoulders[0][1] - ly / U / p.stretch).toFixed(1)}) z ${h[2]} from its shoulder ${Math.hypot(h[0] - s[0], h[1] - s[1], h[2] - s[2]).toFixed(0)} px` })
  console.log(f, 'lean', p.lean.toFixed(2), out.join(' | '))
}

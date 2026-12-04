import { it } from 'vitest'
import { CUES, at } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/scenes/fight/clock'
import { heroPoints, heroSpot } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/scenes/fight/kit/fight-hero-keys'
import { machineStand } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/scenes/fight/kit/fight-machine-standin'
it('dump', () => {
  const rows: string[] = []
  for (const c of CUES) {
    if (!['s3', 's4', 's5', 's6'].includes(c.seq)) continue
    const p = heroPoints(c.frame), m = machineStand(c.frame)
    if (!p) continue
    rows.push(`${c.at.padEnd(6)} he feet (${p.feet.map((v) => v.toFixed(0)).join(',')}) head (${p.head.map((v) => v.toFixed(0)).join(',')}) hands (${p.hands[0].map((v) => v.toFixed(0)).join(',')}) (${p.hands[1].map((v) => v.toFixed(0)).join(',')}) | machine (${m.x.toFixed(0)},${m.y.toFixed(0)})`)
  }
  let worst = 0, where = 0
  for (let n = at('17.1') + 1; n < at('42.1'); n++) { const a = heroSpot(n - 1)!, b = heroSpot(n)!, d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); if (d > worst) { worst = d; where = n } }
  rows.push(`worst step ${worst.toFixed(1)} at frame ${where}`)
  console.log(rows.join('\n'))
})

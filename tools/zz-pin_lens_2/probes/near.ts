import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { eyeAt } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/click'
import { STREET } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
import { type V3 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { TIER_Y, table } from '/home/user/workspace/base/src/table/layout'
const Y2 = TIER_Y[2]!
let worst = 9, at = 0, who = ''
const inside: string[] = []
for (let n = 416; n < take.frameOf('shot4.4'); n++) {
  const e = eyeAt(take, n)
  for (const t of STREET) {
    if (t.has(e)) inside.push(`${n}:${t.id}`)
    for (const [dx, dy, dz] of [[0.3, 0, 0], [-0.3, 0, 0], [0, 0.3, 0], [0, -0.3, 0], [0, 0, -0.3], [0.2, 0.2, 0], [-0.2, 0.2, 0], [0.2, -0.2, 0], [-0.2, -0.2, 0]] as V3[]) if (t.has([e[0] + dx!, e[1] + dy!, e[2] + dz!])) { if (!inside.includes(`near ${t.id}`)) inside.push(`near ${t.id}`, String(n)) }
  }
  for (const p of table.posts) { const d = Math.hypot(e[0] - p.c[0], e[1] - p.c[1]) - p.r; if (p.tier === 2 && d < worst) { worst = d; at = n; who = p.id } }
}
console.log('lens inside a thing or within 0.3 of one:', inside.join(' ') || 'never', '| nearest post', who, worst.toFixed(2), 'balls on', at, '| Y2', Y2)
import takeJson from '/home/user/workspace/base/src/scenes/pinball/take.json'
{
  const st = (takeJson as any).steel[0]
  const out: string[] = []
  for (let n = 490; n < take.frameOf('shot4.4'); n++) {
    const t = n / 60
    const leg = [...st.legs].reverse().find((l: any) => t >= l.t - 1e-6) ?? st.legs[0]
    const dt = t - leg.t
    const sx = leg.p[0] + leg.v[0] * dt, sy = leg.p[1] + leg.v[1] * dt + 0.5 * leg.acc[1] * dt * dt
    const e = eyeAt(take, n), b = take.ballAt(n)
    const dS = Math.hypot(e[0] - sx, e[1] - sy, e[2] - (b.z + 0.5)), dH = Math.hypot(e[0] - b.x, e[1] - b.y, e[2] - (b.z + 0.5))
    out.push(`${n}: steel (${sx.toFixed(2)}, ${(sy - Y2).toFixed(2)}) ${dS.toFixed(2)} he ${dH.toFixed(2)}${t > st.t1 ? ' (steel track over)' : ''}`)
  }
  console.log('balls from the lens, steel ball and he:\n' + out.join('\n'))
}
import { STANDS } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
console.log('highway: ' + STANDS.join(' | '))

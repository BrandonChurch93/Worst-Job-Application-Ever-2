import { test } from 'vitest'
import { scene } from '../src/scenes/pinball/index'
import { ROOM } from '../src/scenes/pinball/kit/seat'
import { project } from '../src/stage/camera'
import { frameOf, steelAt } from '../src/scenes/pinball/kit/standin-s04-take'
test('counts', () => {
  const bad: Record<string, number[]> = { 'out of frame': [], 'cut by the edge': [], 'under an eighth': [], 'edge on': [], 'steel larger': [], 'throw': [] }
  const first = frameOf('s04'), last = frameOf('click3') + 1
  let least = 9, leastN = 0
  for (let n = first; n <= last; n++) {
    let r: any
    try { r = scene.frameAt(n) } catch { bad['throw']!.push(n); continue }
    const c = r.frame.cursors?.[0]
    if (!c) { bad['out of frame']!.push(n); continue }
    const mid: [number, number, number] = [c.x - 960, 540 - c.y, (c.z ?? 0) + ROOM.ball / 2 + 1]
    const p = project(r.pose, mid, 16, 9)
    const rad = p.pxPerUnit * 48, h = (rad * 2) / 9
    if (h < least) { least = h; leastN = n }
    if (p.depth <= 0 || p.x < 0 || p.x > 16 || p.y < 0 || p.y > 9) bad['out of frame']!.push(n)
    else if (p.x - rad < 0 || p.x + rad > 16 || p.y - rad < 0 || p.y + rad > 9) bad['cut by the edge']!.push(n)
    if (h < 0.125) bad['under an eighth']!.push(n)
    const e = [r.pose.eye[0] - mid[0], r.pose.eye[1] - mid[1], r.pose.eye[2] - mid[2]]
    const far = Math.hypot(e[0], e[1], e[2])
    if (c.face) { const f = Math.hypot(c.face.x, c.face.y, c.face.z) || 1; if (Math.abs(c.face.x * e[0] + c.face.y * e[1] + c.face.z * e[2]) / far / f < 0.5) bad['edge on']!.push(n) }
    const s = steelAt(1, n)
    if (s) { const q = project(r.pose, [s.x * 96 - 960, 540 - s.y * 96, s.z * 96 + 48], 16, 9); if (q.depth > 0 && q.x > -1 && q.x < 17 && q.y > -1 && q.y < 10 && q.pxPerUnit > p.pxPerUnit * 1.02) bad['steel larger']!.push(n) }
  }
  const runs = (v: number[]): string => { const o: string[] = []; let a = -9, b = -9; for (const n of v) { if (n === b + 1) b = n; else { if (a >= 0) o.push(a === b ? `${a}` : `${a} to ${b}`); a = b = n } } if (a >= 0) o.push(a === b ? `${a}` : `${a} to ${b}`); return o.join(', ') }
  console.log(`COUNTS ${first} to ${last}: ` + Object.entries(bad).map(([k, v]) => `${k} ${v.length}${v.length ? ' (' + runs(v) + ')' : ''}`).join('; ') + `; least height ${least.toFixed(3)} on ${leastN}`)
  console.log('NAMES ' + ['s04', 'bank.2', 'signHit', 'steelOut', 'shot4.4', 'kickBack', 'steelHit', 'lampsOut', 'steelHome', 'flipperOn', 'click2', 'catchHeld', 'shot4.5', 'doorLit', 'windUp', 'click3', 's05'].map((x) => `${x} ${frameOf(x)}`).join(', '))
})

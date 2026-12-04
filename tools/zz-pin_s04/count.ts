import { atOf } from './film/src/scenes/pinball/contract'
import * as L from './film/src/scenes/pinball/s04/lens'
import { seatAt } from './film/src/scenes/pinball/s04/hero'
import { shown, sub, dot, unit } from './film/src/scenes/pinball/kit/seat'
import { project, toWorld } from './film/src/stage/camera'
import { BALL } from './film/src/table/layout'
import { ballAt, frameOf } from './film/src/scenes/pinball/kit/standin-s04-take'
const a = frameOf('s04' as any), b = frameOf('s05' as any)
const rows: string[] = []; const bad: Record<string, number[]> = { nolens: [], out: [], cut: [], small: [], edge: [], line: [] }
let minS = 9, minSh = 9
for (let n = a; n < b; n++) {
  const at = atOf(n), pose = (L as any).lens(at)
  if (!pose) { bad.nolens!.push(n); continue }
  const p = ballAt(n), w = toWorld(p.x * BALL, p.y * BALL, (p.z + 0.5) * BALL), q = project(pose, w, 16, 9)
  const x = q.x / 16, y = q.y / 9, size = (BALL * q.pxPerUnit) / 9, r = size / 2
  const { seat, glass } = seatAt(n, pose.eye), sh = shown(seat, glass, pose.eye)
  const ang = Math.acos(Math.min(1, Math.abs(dot(unit(seat.tip), unit(sub(pose.eye, glass.at)))))) * 180 / Math.PI
  minS = Math.min(minS, size); minSh = Math.min(minSh, sh)
  if (q.depth <= 0 || x < 0 || x > 1 || y < 0 || y > 1) bad.out!.push(n)
  else if (x - r * 9 / 16 < 0 || x + r * 9 / 16 > 1 || y - r < 0 || y + r > 1) bad.cut!.push(n)
  if (size < 0.125) bad.small!.push(n)
  if (sh < 0.5) bad.edge!.push(n)
  if (ang < 35 && sh < 0.5) bad.line!.push(n)
  if ((n - a) % 6 === 0 || n === frameOf('click2' as any) || n === frameOf('click3' as any)) rows.push(`${n} x${x.toFixed(2)} y${y.toFixed(2)} s${size.toFixed(2)} sh${sh.toFixed(2)} ang${ang.toFixed(0)}`)
}
console.log(rows.join('\n')); console.log('span', a, b - 1, 'minSize', minS.toFixed(3), 'minShown', minSh.toFixed(2)); for (const k in bad) console.log(k, bad[k]!.length, bad[k]!.join(','))

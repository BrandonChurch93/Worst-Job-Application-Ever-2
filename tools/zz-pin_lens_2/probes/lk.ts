// lk.ts: the lens's place and look frame by frame as a place of six figures, its steps, and how far a fixed place of the floor slides in the picture beside him
import { take, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { seen, sub, unit, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const o = JSON.parse(process.argv[2] ?? '{}')
const fix: V3 = o.fix ?? [9.5, 37.75 + 8.5, -3]
let pp: number[] | null = null, pf: { x: number; y: number } | null = null, ph: { x: number; y: number } | null = null
for (let n = o.from; n <= o.to; n++) {
  const v = viewAt(take, n)!, d = unit(sub(v.at, v.eye)), b = take.ballAt(n)
  const p = [v.eye[0], v.eye[1] - 37.75, v.eye[2] + 3, (Math.atan2(d[0], -d[1]) * 180) / Math.PI, (Math.asin(d[2]) * 180) / Math.PI, v.fov]
  const f = seen(v, fix), h = seen(v, [b.x, b.y, b.z + 0.5])
  const mv = (a: { x: number; y: number }, q: { x: number; y: number } | null) => (q ? `${((a.x - q.x) * 960).toFixed(0)},${((a.y - q.y) * 540).toFixed(0)}` : '-')
  console.log(n, p.map((x) => x.toFixed(2)).join(' '), '| steps', pp ? p.map((x, k) => (x - pp![k]!).toFixed(2)).join(' ') : '-', `| floor mark ${f.x.toFixed(2)},${f.y.toFixed(2)} moved ${mv(f, pf)} | he ${h.x.toFixed(2)},${h.y.toFixed(2)} moved ${mv(h, ph)} size ${h.ball.toFixed(3)}`)
  pp = p; pf = f; ph = h
}
throw new Error('DONE')

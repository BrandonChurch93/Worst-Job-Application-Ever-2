// tq.ts: trial of the cut after the top wall's second blow and the standing look, with places and keys changed in memory only:
// {"before":[[x,y,up],..],"after":[[x,y,up],..] (the first places of each list),"go":[..],"lipKey":[fov,sx,sy],"signKey":[fov,sx,sy],"lowKey":[fov,sx,sy],"fall":n}
import { take, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { K } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { cover, between } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, unit, add, mul, dot, len, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { SIGN, steelAt } from '/tmp/sglib.ts'
const o = JSON.parse(process.argv[2] ?? '{}'), C = K.sign.cut
;(o.before ?? []).forEach((p: number[], i: number) => { C.before.way[i]!.eye = p as V3 })
;(o.after ?? []).forEach((p: number[], i: number) => { C.after.way[i]!.eye = p as V3 })
if (o.go) C.after.way[0]!.go = o.go
if (o.goB) C.before.way[1]!.go = o.goB
const setKey = (k: { fov: number; spot: [number, number] }, v?: number[]): void => { if (v) { k.fov = v[0]!; k.spot = [v[1]!, v[2]!] } }
setKey(C.after.keys[0]!, o.lipKey); setKey(C.after.keys[1]!, o.signKey); setKey(C.before.keys[0]!, o.lowKey)
if (o.fall) K.sign.still.fall = o.fall
if (o.late) { K.sign.still.late.fov = o.late[0]; K.sign.still.late.spot = [o.late[1], o.late[2]] }
if (o.open) K.sign.still.open = o.open
if (o.leave) K.sign.still.leave = o.leave
setKey(C.after.keys[2]!, o.steelKey); setKey(C.after.keys[3]!, o.backKey)
;(o.afterLate ?? []).forEach((p: number[], i: number) => { C.after.way[2 + i]!.eye = p as V3 })
const crossed = (eye: V3, m: V3): number => {
  const c = cover(eye, m), fw = unit(sub(m, eye)), r = unit([fw[1], -fw[0], 0]), up: V3 = [r[1] * fw[2] - r[2] * fw[1], r[2] * fw[0] - r[0] * fw[2], r[0] * fw[1] - r[1] * fw[0]]
  let rim = 0; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; if (between(eye, add(m, add(mul(r, 0.5 * Math.cos(a)), mul(up, 0.5 * Math.sin(a)))), 0.5).length) rim++ }
  return Math.round((c.solid + c.wire) * 17) + rim
}
let pd: V3 | null = null, pe: V3 | null = null, ps: { x: number; y: number } | null = null, tot = 0, tm = 0
const ends: V3[] = [[-1, 0], [1, 0]].map(([i]) => [SIGN.mid[0] + i! * SIGN.hw, SIGN.mid[1], SIGN.mid[2]] as V3)
for (let n = o.from ?? 406; n <= (o.to ?? 440); n++) {
  const v = viewAt(take, n)!, b = take.ballAt(n), m: V3 = [b.x, b.y, b.z + 0.5], h = seen(v, m), d = unit(sub(v.at, v.eye)), x = crossed(v.eye, m)
  const t = pd ? (Math.acos(Math.min(1, dot(d, pd))) * 180) / Math.PI : 0, w = pe ? len(sub(v.eye, pe)) : 0
  const sg = seen(v, SIGN.mid), e = ends.map((q) => seen(v, q)), toS = unit(sub(SIGN.mid, v.eye)), face = (Math.acos(Math.min(1, Math.abs(toS[1]))) * 180) / Math.PI
  const slid = ps ? Math.hypot((sg.x - ps.x) * 960, (sg.y - ps.y) * 540) : 0, st = steelAt(n), sq = st ? seen(v, st) : null
  if (n > (o.from ?? 406) && Math.abs(t) < 20) tm = Math.max(tm, t); tot += x
  console.log(`${n} he ${h.x.toFixed(2)},${h.y.toFixed(2)} size ${h.ball.toFixed(3)} crossed ${x} | lens ${v.eye[0].toFixed(2)},${(v.eye[1] - 37.75).toFixed(2)},${(v.eye[2] + 3).toFixed(2)} went ${w.toFixed(2)} turn ${t.toFixed(2)} glass ${v.fov.toFixed(1)} | sign ends ${e.map((q) => q.x.toFixed(2) + ',' + q.y.toFixed(2)).join(' ')} slid ${slid.toFixed(0)} off-face ${face.toFixed(0)}${sq ? ` | steel ${sq.x.toFixed(2)},${sq.y.toFixed(2)} size ${sq.ball.toFixed(2)}` : ''}`)
  pd = d; pe = v.eye; ps = sg
}
console.log(`crossed in all ${tot} | turn most (cut left out) ${tm.toFixed(2)}`)
throw new Error('DONE')

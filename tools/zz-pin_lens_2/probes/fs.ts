import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { K, kickToClick2 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/click'
import { seen, type V3, type View } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, table, BALL } from '/home/user/workspace/base/src/table/layout'
if (process.env.KSET) { const o = JSON.parse(process.env.KSET); for (const k of Object.keys(o)) { if (k === 'keys') { for (const i of Object.keys(o.keys)) Object.assign((K.keys as any)[i], o.keys[i]) } else (K as any)[k] = o[k] } }
const G2 = floorZ(2)
const fh = table.models.find((m) => m.id === 'street.firehouse')!
const SW = 186.234375 / BALL / 2, SH = 23.28125 / BALL / 2
const sc: V3 = [fh.box[0] + fh.box[2] / 2, fh.box[1] + fh.box[3] - 8 / BALL - SH * 0.8660254, G2 + fh.h + 6 / BALL + SH * 0.5]
const upv: V3 = [0, -0.8660254, 0.5]
const pts: V3[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [sc[0] + a! * SW, sc[1] + b! * SH * upv[1], sc[2] + b! * SH * upv[2]] as V3)
console.log('BALL', BALL, 'sign middle', sc.map((x) => x.toFixed(2)).join(','), 'half width', SW.toFixed(2), 'firehouse box', fh.box.join(','), 'h', fh.h)
for (let n = 416; n <= 432; n++) { const v = kickToClick2(take, n) as View; const b = take.ballAt(n); const h = seen(v, [b.x, b.y, b.z + 0.5]); console.log(n, 'he', h.x.toFixed(2), h.y.toFixed(2), h.ball.toFixed(3), 'sign corners', pts.map((p) => { const q = seen(v, p); return q.x.toFixed(3) + '/' + q.y.toFixed(3) }).join(' '), 'eye', v.eye.map((x) => x.toFixed(2)).join(','), 'fov', v.fov.toFixed(1)) }

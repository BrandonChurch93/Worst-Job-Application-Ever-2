import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen, aim, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { SPIRAL_TOP } from '/home/user/workspace/wjae/src/table/layout'
const args = process.argv.slice(2).map(Number)
const [a, e, d, fov, sx, sy, n = 149] = args as [number, number, number, number, number, number, number]
const p = take.ballAt(n)
const h: V3 = [p.x, p.y, p.z + 0.5]
const A = (a * Math.PI) / 180, E = (e * Math.PI) / 180
const eye: V3 = [h[0] + d * Math.sin(A) * Math.cos(E), h[1] + d * Math.cos(A) * Math.cos(E), h[2] + d * Math.sin(E)]
const v = { eye, at: aim(eye, h, sx, sy, fov), fov, open: 0 }
const s = (q: V3) => seen(v, q)
const f = (q: { x: number; y: number }) => `${Math.round(q.x * 100)}/${Math.round(q.y * 100)}`
const me = s(h)
const hqT = s([10, 19.75, 3]), hqB = s([10, 19.75, -1]), hqL = s([8.3, 19.75, 1]), hqR = s([11.7, 19.75, 1])
// the gear: rod from his back (0.5 behind) to the knob 1.1 behind, at his middle's height
const touch = s([h[0], h[1] + 0.5, h[2]]), knob = s([h[0], h[1] + 1.1, h[2] - 0.1])
const off = (q: { x: number; y: number }) => Math.hypot((q.x - me.x) * 16 / 9, q.y - me.y) / me.ball
// does the garage stand before HQ: sight lines from the lens to HQ's front (5 across, 3 up) against the garage's round frame
let hid = 0, all = 0
for (const x of [8.5, 9.25, 10, 10.75, 11.5]) for (const z of [-0.5, 1, 2.5]) {
  all++
  const to: V3 = [x, 19.75, z]
  let cut = false
  for (let t = 0; t <= 1; t += 0.002) {
    const q: V3 = [eye[0] + (to[0] - eye[0]) * t, eye[1] + (to[1] - eye[1]) * t, eye[2] + (to[2] - eye[2]) * t]
    if (Math.hypot(q[0] - 15.2, q[1] - 43.2) < 1.525 && q[2] > -3 + 1.3 && q[2] < -3 + SPIRAL_TOP + 0.2) { cut = true; break }
  }
  if (cut) hid++
}
console.log(`a ${a} e ${e} d ${d} fov ${fov}: eye ${eye.map((q) => q.toFixed(1)).join(',')} he ${f(me)} ${(me.ball * 100).toFixed(0)}% | HQ top ${f(hqT)} foot ${f(hqB)} L ${f(hqL)} R ${f(hqR)} tall ${(Math.abs(hqB.y - hqT.y) / me.ball).toFixed(2)} of him | garage before HQ on ${hid} of ${all} | rod meets him ${off(touch).toFixed(2)} from his middle, knob ${off(knob).toFixed(2)} at ${f(knob)} | garage top ${SPIRAL_TOP.toFixed(2)}`)

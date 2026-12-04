import { seen, aim, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
const c: V3 = [17.7, Number(process.argv[2] ?? 49.14), -2.5]
const knob: V3 = [17.7, 50.45, -2.6], kr = 0.4
const P: Record<string, V3> = { hqTop: [10, 19.75, 3], hqFoot: [10, 19.75, -1], hqL: [8.3, 19.75, 1], hqR: [11.7, 19.75, 1] }
const rows: string[] = []
for (const a of [-12, -18]) for (const e of [34, 37, 40, 44, 48]) for (const D of [3.6, 3.9, 4.2, 4.6]) for (const fov of [54, 58, 62, 66]) for (const dn of [0.72, 0.76, 0.8]) {
  const ar = a * Math.PI / 180, er = e * Math.PI / 180
  const eye: V3 = [c[0] + D * Math.sin(ar) * Math.cos(er), c[1] + D * Math.cos(ar) * Math.cos(er), c[2] + D * Math.sin(er)]
  const v = { eye, at: aim(eye, c, 0.75, dn, fov), fov }
  const h = seen(v, c), k = seen(v, knob), t = seen(v, P.hqTop!), f = seen(v, P.hqFoot!), l = seen(v, P.hqL!), r = seen(v, P.hqR!)
  const kTop = k.y - kr * k.ball, kL = k.x - kr * k.ball * 9 / 16
  const gap = Math.hypot((k.x - h.x) * 16 / 9, k.y - h.y) - h.ball / 2 - kr * k.ball
  if (t.y < 0.02 || h.ball < 0.25 || eye[2] < -0.05) continue
  if (kTop < 0.93 && gap < 0.0) continue
  rows.push(`a${a} e${e} D${D} fov${fov} dn${dn}: he ${(h.ball * 100).toFixed(0)}% hq ${(l.x * 100).toFixed(0)}-${(r.x * 100).toFixed(0)} top ${(t.y * 100).toFixed(0)} foot ${(f.y * 100).toFixed(0)} knobTop ${(kTop * 100).toFixed(0)} z ${eye[2].toFixed(2)} y ${eye[1].toFixed(1)} knobX ${(k.x * 100).toFixed(0)} gap ${(gap * 100).toFixed(0)}`)
}
console.log(rows.join('\n'))

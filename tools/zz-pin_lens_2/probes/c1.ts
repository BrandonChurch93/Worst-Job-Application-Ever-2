import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as H, BANK_CUT } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { seen, sub, unit, dot, len, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
console.log('BANK_CUT', BANK_CUT)
let pv: View | null = null, ps: any = null
for (let n = 473; n <= 500; n++) {
  const v = H(take, n) as View, b = take.ballAt(n), s = seen(v, [b.x, b.y, b.z + 0.5])
  const tu = pv ? (Math.acos(Math.min(1, dot(unit(sub(v.at, v.eye)), unit(sub(pv.at, pv.eye))))) * 180) / Math.PI : 0
  const mv = ps ? Math.hypot(((s.x - ps.x) * 16) / 9, s.y - ps.y) : 0
  if (n >= 474) console.log(`${n}: he ${s.x.toFixed(2)} across ${s.y.toFixed(2)} down, size ${s.ball.toFixed(3)}, moved ${(mv * 100).toFixed(1)} hundredths of the height, going ${ps ? ((Math.atan2(((s.x - ps.x) * 16) / 9, -(s.y - ps.y)) * 180) / Math.PI).toFixed(0) : '-'} (0 up the picture, 90 rightwards), lens turned ${tu.toFixed(2)} degrees, lens went ${pv ? len(sub(v.eye, pv.eye)).toFixed(2) : '-'} balls, glass ${v.fov.toFixed(1)}`)
  pv = v; ps = s
}

// sg.ts: the sign of the firehouse, the steel ball and the chute's mouth in the picture, frame by frame, with what stands between the lens and each
import { take, shotAt, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { sub, unit, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { row } from '/tmp/sglib.ts'
const o = JSON.parse(process.argv[2] ?? '{}')
let pd: V3 | null = null
for (let n = o.from ?? 426; n <= (o.to ?? 446); n++) {
  const v = viewAt(take, n)!
  console.log(shotAt(take, n)!.view.slice(0, 2), row(v, n, pd), 'eye', v.eye.map((x) => x.toFixed(2)).join(','), 'glass', v.fov.toFixed(1))
  pd = unit(sub(v.at, v.eye))
}
throw new Error('DONE')

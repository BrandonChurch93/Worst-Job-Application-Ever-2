// fl.ts: where the right Street flipper's pivot and tip stand in the picture on the frames about the click
import { take, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { flipperLine } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const o = JSON.parse(process.argv[2] ?? '{}'), c = take.frameOf('click1' as never), fl = flipperLine('street.flipper.right')
for (let n = c + (o.a ?? -3); n <= c + (o.b ?? 8); n++) {
  const v = viewAt(take, n)!, b = take.ballAt(n), z = b.z
  const p = seen(v, [fl.pivot[0], fl.pivot[1], z + 0.3] as V3), t = seen(v, [fl.tip[0], fl.tip[1], z + 0.3] as V3), s = seen(v, [b.x, b.y, z + 0.5] as V3)
  console.log(`${n}: pivot ${p.x.toFixed(3)},${p.y.toFixed(3)} tip ${t.x.toFixed(3)},${t.y.toFixed(3)} | he ${s.x.toFixed(2)},${s.y.toFixed(2)} size ${s.ball.toFixed(3)} glass ${v.fov.toFixed(1)} | pivot ${fl.pivot.map((q) => q.toFixed(2))} tip ${fl.tip.map((q) => q.toFixed(2))} he ${b.x.toFixed(2)},${b.y.toFixed(2)}`)
}
throw new Error('DONE')

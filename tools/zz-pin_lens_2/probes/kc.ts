// kc.ts: what the scene's lens gives about the kick's cut: for each frame the view that holds it, his size and place in the picture,
// how far the lens went and turned since the frame before, the glass, and the table's own time
import { take, shotAt, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { seen, sub, unit, dot, len, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const o = JSON.parse(process.argv[2] ?? '{}')
const k = take.frameOf('houseKick' as never), from = o.from ?? k - 3, to = o.to ?? k + 20
let pe: V3 | null = null, pd: V3 | null = null, ps: { x: number; y: number } | null = null
for (let n = from; n <= to; n++) {
  const v = viewAt(take, n)!, b = take.ballAt(n), m: V3 = [b.x, b.y, b.z + 0.5], s = seen(v, m), d = unit(sub(v.at, v.eye))
  const went = pe ? len(sub(v.eye, pe)) : 0, turn = pd ? (Math.acos(Math.min(1, dot(d, pd))) * 180) / Math.PI : 0
  const moved = ps ? Math.hypot(s.x - ps.x, ((s.y - ps.y) * 9) / 16) * 100 : 0
  const t = (take as { timeOf?: (n: number) => number }).timeOf
  console.log(`${n} ${shotAt(take, n)!.view.slice(0, 2)} size ${s.ball.toFixed(3)} at ${s.x.toFixed(2)},${s.y.toFixed(2)} moved ${moved.toFixed(1)} | lens went ${went.toFixed(2)} turn ${turn.toFixed(2)} glass ${v.fov.toFixed(1)} eye ${v.eye.map((x) => x.toFixed(2)).join(',')} | time ${t ? t(n).toFixed(3) : '-'} ball ${m.map((x) => x.toFixed(2)).join(',')}`)
  pe = v.eye; pd = d; ps = s
}
throw new Error('DONE')

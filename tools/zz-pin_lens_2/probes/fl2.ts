// fl2.ts: trial of one place more after the click (K.far's `after`, set here for the trial only): the flipper's pivot and tip in the picture,
// his place and size, the lens's turn, about the click
import { take, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { K } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { flipperLine } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, unit, dot, len, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
const o = JSON.parse(process.argv[2] ?? '{}'), c = take.frameOf('click1' as never), e = take.frameOf('bank.1' as never), fl = flipperLine('street.flipper.right'), Y2 = TIER_Y[2]!, G2 = floorZ(2)
const lay = (K.far as unknown as Record<string, { after?: { at: number[]; places: number[][] } }>)[o.key ?? 'D7']!
const place = (n: number): number[] => { const v = viewAt(take, n)!, d = unit(sub(v.at, v.eye)); return [v.eye[0], v.eye[1] - Y2, v.eye[2] - G2, (Math.atan2(d[0], -d[1]) * 180) / Math.PI, (Math.asin(d[2]) * 180) / Math.PI, v.fov] }
const k = c + (o.on ?? 2), base = place(k)
if (o.say) console.log('the place on', k, 'as laid:', base.map((x) => x.toFixed(4)).join(', '))
const run = (add: number[], say: boolean): { piv: number; turn: number; hx: number[] } => {
  if (o.none) delete lay.after; else lay.after = { at: [(k - c) / (e - c)], places: [base.map((x, i) => x + (add[i] ?? 0))] }
  let pd: V3 | null = null, pe: V3 | null = null, piv = 0, turn = 0; const hx: number[] = []
  for (let n = c + (o.a ?? -6); n <= c + (o.b ?? 9); n++) {
    const v = viewAt(take, n)!, b = take.ballAt(n), d = unit(sub(v.at, v.eye))
    const p = seen(v, [fl.pivot[0], fl.pivot[1], b.z + 0.3] as V3), t = seen(v, [fl.tip[0], fl.tip[1], b.z + 0.3] as V3), s = seen(v, [b.x, b.y, b.z + 0.5] as V3)
    const tn = pd ? (Math.acos(Math.min(1, dot(d, pd))) * 180) / Math.PI : 0, went = pe ? len(sub(v.eye, pe)) : 0
    if (pd) turn = Math.max(turn, tn); if (n === c || n === c + 2) piv = Math.max(piv, p.x, t.x, 1 - Math.min(p.x, t.x)); hx.push(s.x)
    if (say) console.log(`${n}: pivot ${p.x.toFixed(3)},${p.y.toFixed(3)} tip ${t.x.toFixed(3)},${t.y.toFixed(3)} | he ${s.x.toFixed(3)},${s.y.toFixed(2)} size ${s.ball.toFixed(3)} glass ${v.fov.toFixed(1)} | turn ${tn.toFixed(2)} went ${went.toFixed(2)} round ${((Math.atan2(d[0], -d[1]) * 180) / Math.PI).toFixed(2)}`)
    pd = d; pe = v.eye
  }
  return { piv, turn, hx }
}
if (o.add) { const r = run(o.add, true); console.log('place:', JSON.stringify(lay.after)) }
else for (const dr of o.dr ?? [0, 2, 3, 4, 5]) for (const dg of o.dg ?? [0, 1.5, 2.5]) { const r = run([0, 0, 0, dr, 0, dg], false); console.log(`round +${dr} glass +${dg}: flipper's far end on the click and two after ${r.piv.toFixed(3)} | turn most ${r.turn.toFixed(2)}`) }
throw new Error('DONE')

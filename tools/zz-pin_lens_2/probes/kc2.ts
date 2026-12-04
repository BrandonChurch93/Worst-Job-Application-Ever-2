// kc2.ts: what of the Street stands between the lens and him on the first frames of the low view after the kick's cut, as the file gives
// it and with the lens's start shifted by a few trial steps (the shift fades as the lens's own way to its second place comes in)
import { take, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { cover, between } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, unit, add, mul, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const o = JSON.parse(process.argv[2] ?? '{}')
const k = take.frameOf('houseKick' as never), from = o.from ?? k + 4, to = o.to ?? k + 12
const cut = o.cut ?? k + 4
const row = (d: V3, say: boolean): { worst: number; sum: number; three: number } => {
  let worst = 0, sum = 0, three = 0
  for (let n = from; n <= to; n++) {
    const v = viewAt(take, n)!, b = take.ballAt(n), m: V3 = [b.x, b.y, b.z + 0.5]
    const uu = Math.min(1, Math.max(0, (n - cut) / (k + 12 - cut))), w = o.fade === 0 ? 1 : Math.pow(1 - uu, o.pow ?? 2)
    const eye: V3 = [v.eye[0] + d[0] * w, v.eye[1] + d[1] * w, v.eye[2] + d[2] * w]
    const c = cover(eye, m)
    // his rim as well: 12 places at half a ball from his middle, as the lens sees him
    const f = unit(sub(m, eye)), r = unit([f[1], -f[0], 0]), up: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
    let rim = 0; const rb = new Set<string>(); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; const h = between(eye, add(m, add(mul(r, 0.5 * Math.cos(a)), mul(up, 0.5 * Math.sin(a)))), 0.5); if (h.length) rim++; for (const t of h) rb.add(t.id) }
    const all = Math.round((c.solid + c.wire) * 17) + rim
    worst = Math.max(worst, all); sum += all; if (n <= from + 4 && (n - from) % 2 === 0) three += all
    if (say) { const s = seen({ ...v, eye }, m); console.log(`${n}: ${all}/29 of his glass and rim crossed (rim ${rim}/12, solid ${Math.round(c.solid * 17)}, rails ${Math.round(c.wire * 17)}) by ${[...new Set([...c.by, ...rb])].join(', ') || 'nothing'} | he ${m.map((x) => x.toFixed(2)).join(',')} far ${Math.hypot(m[0] - eye[0], m[1] - eye[1], m[2] - eye[2]).toFixed(2)} | size ${s.ball.toFixed(3)} | lens ${eye.map((x) => x.toFixed(2)).join(',')}`) }
  }
  return { worst, sum, three }
}
if (o.d) row(o.d, true)
else if (o.grid) {
  const out: string[] = []
  for (const dz of o.dz ?? [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.4]) for (const dx of o.dx ?? [0, 0.25, 0.5, 0.75, 1]) for (const dy of o.dy ?? [-0.5, 0, 0.5]) { const r = row([dx, dy, dz], false); out.push(`${r.three} ${r.sum} ${r.worst} | shift ${dx} ${dy} ${dz}`) }
  console.log(out.sort((a, b) => Number(a.split(' ')[0]) - Number(b.split(' ')[0]) || Number(a.split(' ')[1]) - Number(b.split(' ')[1])).slice(0, o.top ?? 24).join('\n'))
} else row([0, 0, 0], true)
throw new Error('DONE')

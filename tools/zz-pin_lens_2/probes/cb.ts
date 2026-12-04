// cb.ts: a way of the lens given as nodes [frame, x, Street y, up], drawn through them as a smooth curve; per frame: the 29 places on him crossed
// by the Street's things, the lens's travel, its rise, its distance from him, and the turn of a look held on him
import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { cover, between } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { sub, unit, add, mul, len, dot, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const o = JSON.parse(process.argv[2] ?? '{}'), Y = 37.75, Z = -3, N: number[][] = o.nodes
const crossed = (eye: V3, m: V3): number => {
  const c = cover(eye, m), fw = unit(sub(m, eye)), r = unit([fw[1], -fw[0], 0]), up: V3 = [r[1] * fw[2] - r[2] * fw[1], r[2] * fw[0] - r[0] * fw[2], r[0] * fw[1] - r[1] * fw[0]]
  let rim = 0; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; if (between(eye, add(m, add(mul(r, 0.5 * Math.cos(a)), mul(up, 0.5 * Math.sin(a)))), 0.5).length) rim++ }
  return Math.round((c.solid + c.wire) * 17) + rim
}
const tan = (i: number): number[] => { const a = N[Math.max(0, i - 1)]!, b = N[Math.min(N.length - 1, i + 1)]!; return [1, 2, 3].map((k) => (b[k]! - a[k]!) / (b[0]! - a[0]!)) }
const eyeAt = (n: number): V3 => {
  let i = 0; while (i < N.length - 2 && n > N[i + 1]![0]!) i++
  const a = N[i]!, b = N[i + 1]!, h = b[0]! - a[0]!, t = Math.min(1, Math.max(0, (n - a[0]!) / h)), ta = tan(i), tb = tan(i + 1)
  const h00 = 2 * t ** 3 - 3 * t ** 2 + 1, h10 = t ** 3 - 2 * t ** 2 + t, h01 = -2 * t ** 3 + 3 * t ** 2, h11 = t ** 3 - t ** 2
  return [1, 2, 3].map((k) => h00 * a[k]! + h10 * h * ta[k - 1]! + h01 * b[k]! + h11 * h * tb[k - 1]!) as unknown as V3
}
let pe: V3 | null = null, pd: V3 | null = null, tot = 0, ev = 0, tm = 0, sm = 0; const line: string[] = []
for (let n = o.from ?? N[0]![0]!; n <= (o.to ?? N[N.length - 1]![0]!); n++) {
  const e = eyeAt(n), b = take.ballAt(n), m: V3 = [b.x, b.y, b.z + 0.5], w: V3 = [e[0], e[1] + Y, e[2] + Z], c = crossed(w, m), d = unit(sub(m, w))
  const st = pe ? len(sub(e, pe)) : 0, t = pd ? (Math.acos(Math.min(1, dot(d, pd))) * 180) / Math.PI : 0
  tot += c; if (n % 2 === 0) ev += c; tm = Math.max(tm, t); sm = Math.max(sm, st)
  if (!o.quiet) console.log(`${n} lens ${e.map((x) => x.toFixed(2)).join(', ')} | travel ${st.toFixed(2)} rise ${pe ? (e[2] - pe[2]).toFixed(2) : '-'} | from him ${len(sub(w, m)).toFixed(2)} | look down ${(-Math.asin(d[2]) * 180 / Math.PI).toFixed(0)} turn ${t.toFixed(2)} | crossed ${c}`)
  line.push(`${n}:${c}`); pe = e; pd = d
}
console.log(`crossed, all frames ${tot}, even frames ${ev} | travel most ${sm.toFixed(2)} | turn of a look held on him most ${tm.toFixed(2)}`); console.log(line.filter((s) => !s.endsWith(':0')).join(' '))
throw new Error('DONE')

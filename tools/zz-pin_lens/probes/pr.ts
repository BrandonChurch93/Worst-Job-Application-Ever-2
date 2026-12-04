import { take, viewAt, shotAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
// the sign's board as fitted to a drawn picture of view 07 (its four corners, balls)
const corners: V3[] = []
for (const i of [-1, 1]) for (const j of [0, 1]) corners.push([4.5 + i * 1.09, 41.47 - j * 0.42 * 0.866, -0.985 + j * 0.42 * 0.5])
const [a, b] = process.argv.slice(2).map(Number)
let prev = 0, pe: V3 | null = null
for (let n = a!; n <= b!; n++) {
  const v = viewAt(take, n)!; const q = take.ballAt(n); const c: V3 = [q.x, q.y, q.z + 0.5]; const h = seen(v, c)
  const cs = corners.map((k) => seen(v, k)); const top = Math.min(...cs.map((k) => k.y)), l = Math.min(...cs.map((k) => k.x)), r = Math.max(...cs.map((k) => k.x))
  const d = Math.hypot(v.eye[0] - c[0], v.eye[1] - c[1], v.eye[2] - c[2]); const mv = pe ? Math.hypot(v.eye[0] - pe[0], v.eye[1] - pe[1], v.eye[2] - pe[2]) : 0
  console.log(`${n} ${shotAt(take, n)!.view.slice(0, 2)}: he ${(h.ball * 100).toFixed(2)} step ${prev ? ((h.ball - prev) * 100).toFixed(2) : '-'} | at ${(h.x * 100).toFixed(0)},${(h.y * 100).toFixed(0)} crown ${((h.y - h.ball / 2) * 100).toFixed(0)} foot ${((h.y + h.ball / 2) * 100).toFixed(1)} | sign top ${(top * 100).toFixed(1)} x ${(l * 100).toFixed(0)}..${(r * 100).toFixed(0)} | lens ${d.toFixed(3)} off, went ${mv.toFixed(3)}`)
  prev = h.ball; pe = v.eye
}

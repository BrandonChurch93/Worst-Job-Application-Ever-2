import { SHOTS, shotAt, take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { NAMES } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/take'
import { seen, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, APRON_Y } from '/home/user/workspace/wjae/src/table/layout'
const Y = TIER_Y as number[]
const SPOTS: Record<string, V3> = {
  street: [10, Y[2]! + 5, floorZ(2)], office: [10, Y[1]! + 5, floorZ(1)], corp: [10, Y[0]! + 8, floorZ(0)],
  slA: [13.95, Y[2]! + 5.55, floorZ(2) + 0.5], slB: [13.95, Y[2]! + 7.05, floorZ(2) + 0.5], slC: [12.65, Y[2]! + 7.45, floorZ(2) + 0.5],
  llA: [6.05, Y[2]! + 5.55, floorZ(2) + 0.5], llB: [6.05, Y[2]! + 7.05, floorZ(2) + 0.5], llC: [7.35, Y[2]! + 7.45, floorZ(2) + 0.5],
  tipRS: [10.75, Y[2]! + 10.22, floorZ(2) + 0.3], pivRS: [13.47, Y[2]! + 8.95, floorZ(2) + 0.3], plateL: [8.8, APRON_Y + 0.5, floorZ(2)], plateR: [11.2, APRON_Y + 0.5, floorZ(2)],
  door: [10, Y[0]! + 5.02, floorZ(0) + 0.9], post: [9.5, Y[0]! + 6.1, floorZ(0) + 0.5], tipLC: [9.25, Y[0]! + 10.22, floorZ(0) + 0.3], tipRC: [10.75, Y[0]! + 10.22, floorZ(0) + 0.3],
  doorL: [8.25, Y[0]! + 6.1, floorZ(0) + 0.5], doorR: [10.75, Y[0]! + 6.1, floorZ(0) + 0.5], sign: [4.5, Y[2]! + 3.8, floorZ(2) + 1.6],
  tipLO: [9.25, Y[1]! + 10.22, floorZ(1) + 0.3], pivLO: [6.53, Y[1]! + 8.95, floorZ(1) + 0.3], slingR: [13.95, Y[2]! + 6.3, floorZ(2) + 0.4],
  hqTop: [10, Y[0]! + 4.5, floorZ(0) + 4], hqL: [8.3, Y[0]! + 4.5, floorZ(0) + 2], hqR: [11.7, Y[0]! + 4.5, floorZ(0) + 2], hqFoot: [10, Y[0]! + 4.5, floorZ(0)], knob: [17.7, Y[2]! + 11.6, floorZ(2) + 0.4], laneUp: [17.7, Y[2]! + 2, floorZ(2)],
  tipRO: [10.75, Y[1]! + 10.22, floorZ(1) + 0.3], coil: [15.2, Y[2]! + 5.45, floorZ(2) + 2.5], fire: [4.5, Y[2]! + 3.8, floorZ(2) + 0.6], sgA: [4.5, Y[2]! + 3.61 - 0.103920, floorZ(2) + 2.12 + 0.060000], sgB: [4.5, Y[2]! + 3.61 + 0.103920, floorZ(2) + 2.12 - 0.060000], sgC: [4.5, Y[2]! + 3.61 - 0.103920, floorZ(2) + 2.12 - 0.060000], sgD: [4.5, Y[2]! + 3.61 + 0.103920, floorZ(2) + 2.12 + 0.060000], sgL: [3.53, Y[2]! + 3.61, floorZ(2) + 2.12], sgR: [5.47, Y[2]! + 3.61, floorZ(2) + 2.12]
}
const pc = (v: number): string => `${Math.round(v * 100)}`
const [a, b, step, ...spots] = process.argv.slice(2)
const A = isNaN(Number(a)) ? take.frameOf((NAMES as Record<string, string>)[a!] ?? a!) : Number(a)
const B = isNaN(Number(b)) ? take.frameOf((NAMES as Record<string, string>)[b!] ?? b!) : Number(b)
for (let n = A; n <= B; n += Number(step)) {
  const v = viewAt(take, n)
  if (!v) { console.log(n, 'no view'); continue }
  const p = take.ballAt(n)
  const w = seen(v, [p.x, p.y, p.z + 0.5])
  let row = `n ${n} b ${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)} ${shotAt(take, n)!.view.slice(0, 2)} he ${pc(w.x)}/${pc(w.y)} ${pc(w.ball)}%${w.ahead ? '' : ' BEHIND'} eye ${v.eye.map((q) => q.toFixed(1)).join(',')}`
  for (const s of spots) { const q = seen(v, SPOTS[s]!); row += ` | ${s} ${pc(q.x)}/${pc(q.y)}${q.ahead ? '' : 'B'}` }
  console.log(row)
}
void SHOTS

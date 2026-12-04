import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
const [a, b] = process.argv.slice(2).map(Number)
const dir = (v: { eye: number[]; at: number[] }): number[] => { const d = [v.at[0]! - v.eye[0]!, v.at[1]! - v.eye[1]!, v.at[2]! - v.eye[2]!]; const l = Math.hypot(...d); return d.map((q) => q / l) }
let out = ''
for (let n = a!; n <= b!; n++) {
  const p = viewAt(take, n - 1)!, q = viewAt(take, n)!
  const move = Math.hypot(q.eye[0]! - p.eye[0]!, q.eye[1]! - p.eye[1]!, q.eye[2]! - p.eye[2]!)
  const dp = dir(p), dq = dir(q)
  const turn = Math.acos(Math.min(1, dp[0]! * dq[0]! + dp[1]! * dq[1]! + dp[2]! * dq[2]!)) * 180 / Math.PI
  out += `n ${n}: travel ${move.toFixed(3)} balls, turn ${turn.toFixed(2)} deg, fov ${q.fov.toFixed(1)}, heading ${(Math.atan2(q.at[0]! - q.eye[0]!, -(q.at[1]! - q.eye[1]!)) * 180 / Math.PI).toFixed(0)}, down ${(Math.asin(-dq[2]!) * 180 / Math.PI).toFixed(0)}\n`
}
console.log(out)

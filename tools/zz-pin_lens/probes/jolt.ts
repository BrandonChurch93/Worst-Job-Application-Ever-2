import { take, viewAt, shotAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
// inside-frame travel of the lens and of its look, against the frames around it: a throw that turns inside one frame draws a double picture
const d = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)
const [a, b] = process.argv.slice(2).map(Number)
for (let n = a!; n < b!; n++) {
  const v0 = viewAt(take, n), v1 = viewAt(take, n + 0.5), p = viewAt(take, n - 0.5), q = viewAt(take, n + 1)
  if (!v0 || !v1 || !p || !q) continue
  if (shotAt(take, n)!.view !== shotAt(take, n + 0.5)!.view || shotAt(take, n - 0.5)!.view !== shotAt(take, n)!.view) continue
  const inside = d(v0.eye, v1.eye) + d(v0.at, v1.at), before = d(p.eye, v0.eye) + d(p.at, v0.at)
  // direction turn: the half before against the half inside
  const dot = (v0.at[0]! - p.at[0]!) * (v1.at[0]! - v0.at[0]!) + (v0.at[1]! - p.at[1]!) * (v1.at[1]! - v0.at[1]!) + (v0.at[2]! - p.at[2]!) * (v1.at[2]! - v0.at[2]!)
  if (inside > 0.04 && (inside > 3 * before || dot < 0)) console.log(n, shotAt(take, n)!.view, 'inside', inside.toFixed(3), 'before', before.toFixed(3), dot < 0 ? 'TURNS' : '')
}

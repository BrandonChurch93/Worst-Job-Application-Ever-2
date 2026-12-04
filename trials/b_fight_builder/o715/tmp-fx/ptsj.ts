import { fightPoseAt, fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/fight/choreo'
import { toPage, STAND } from '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/finish/acting'
import { UNIT } from '/home/user/workspace/wja-scratch/c8/fight-join/src/cursor/contract'
const UP = Math.PI / 2 - 0.698
// page x and px above the floor of: tip, near shoulder, far shoulder, lowest card point, hands, feet. Boss is to the left (smaller x).
for (const f of process.argv.slice(2).map(Number)) {
  const p = fightPoseAt(f)!, c = Math.cos(p.lean), s = Math.sin(p.lean)
  const at = (ox: number, oy: number): number[] => { const dx = (ox - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - oy) * UNIT * p.stretch; const q = toPage({ ...p, rise: 1, tip: UP }, p.hip[0] + dx * c - dy * s, p.hip[1] + dx * s + dy * c, 0); return [q.x, q.z] }
  const fm = (v: number[]): string => `(${v[0]!.toFixed(0)}, ${v[1]!.toFixed(0)})`
  const hands = p.hands.map((h) => { const q = toPage({ ...p, rise: 1, tip: UP }, h[0], h[1], h[2]); return [q.x, q.z] })
  const feet = p.feet.map((h) => { const q = toPage({ ...p, rise: 1, tip: UP }, h[0], h[1], 0); return [q.x, q.z] })
  const O = [[0,0],[0,16.2],[3.9,12.6],[6.9,19],[9.6,17.8],[6.7,11.6],[11.8,11.6]].map(([x, y]) => at(x!, y!))
  const sh = [at(1.6, 10.6), at(7.0, 10.6)]
  const d = (a: number[], b: number[]): string => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!).toFixed(0)
  console.log(f, 'tip', fm(O[0]!), 'foot', fm(O[1]!), 'stem', fm(O[3]!), fm(O[4]!), 'wing', fm(O[6]!), '| sh', sh.map(fm).join(' '), '| hands', hands.map(fm).join(' '), 'arm', d(hands[0]!, sh[0]!), d(hands[0]!, sh[1]!), '/', d(hands[1]!, sh[0]!), d(hands[1]!, sh[1]!), '| feet', feet.map(fm).join(' '))
}

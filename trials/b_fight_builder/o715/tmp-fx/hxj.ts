import { fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-join2/src/boss/fight/choreo'
import { fightFxAt } from '/home/user/workspace/wja-scratch/c8/fight-join2/src/boss/fight/choreo'
import { toPage } from '/home/user/workspace/wja-scratch/c8/fight-join2/src/boss/finish/acting'
import { BLOWS } from '/home/user/workspace/wja-scratch/c8/fight-join2/src/cursor/film/blows'
const UP = Math.PI / 2 - 0.698
for (const f of process.argv.slice(2).map(Number)) {
  const p = fightPoseAt(f)!
  const hands = p.hands.map((h) => { const q = toPage({ ...p, rise: 1, tip: UP }, h[0], h[1], h[2]); return `(${q.x.toFixed(0)}, ${q.y.toFixed(0)}, ${q.z.toFixed(0)})` })
  const feet = p.feet.map((h) => { const q = toPage({ ...p, rise: 1, tip: UP }, h[0], h[1], 0); return `(${q.x.toFixed(0)}, ${q.y.toFixed(0)}, ${q.z.toFixed(0)})` })
  const b = BLOWS.find((b) => b.frame === f)
  console.log(f, 'hands', hands.join(' '), 'feet', feet.join(' '), 'blow', b && [b.x, b.y, b.z].join(','), 'fx', JSON.stringify(fightFxAt(f).hits.map((h) => ({ x: Math.round(h.x), y: Math.round(h.y), z: Math.round(h.z), r: Math.round(h.r), out: h.out, big: h.big, limb: h.limb, age: h.age, life: h.life }))))
}

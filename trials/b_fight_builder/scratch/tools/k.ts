import { frameAt } from '../../fight-wt/src/boss/fight/score'
import { fightPoseAt, fightPlaceAt, fightSkids, fightFxAt, fightContacts } from '../../fight-wt/src/boss/fight/choreo'
const c = fightContacts().filter((b) => b.frame >= 9030 && b.frame <= 9110)
console.log(JSON.stringify(c))
for (const f of [9027, 9030, 9033, 9036, 9038, 9039, 9040, 9041, 9044, 9049]) { const p = fightPoseAt(f)!; console.log(f, JSON.stringify(p.hands), p.lean?.toFixed(2), Math.round(p.x), Math.round(p.y)) }
for (const f of [9091, 9094, 9097, 9098, 9099, 9103]) { const p = fightPoseAt(f)!; console.log(f, JSON.stringify(p.feet.map((v) => v.map((n) => +n.toFixed(1)))), Math.round(p.x), Math.round(p.y), Math.round(p.ground)) }
console.log(JSON.stringify(fightSkids().map((k) => ({ from: k.from, to: k.to, s: k.shoes.map((a) => a.map((v) => v.map(Math.round))) }))))
for (const f of [9195, 9200, 9211, 9240]) { const p = fightPoseAt(f)!, fx = fightFxAt(f); console.log(f, 'lean', p.lean, 'sparks', fx.sparks.length, 'dust', fx.sparks.filter((s) => s.dust).length) }
const h = fightPoseAt(9255)!; console.log(9255, JSON.stringify(h.hands), JSON.stringify(h.grip ?? null), Object.keys(h).join(','))

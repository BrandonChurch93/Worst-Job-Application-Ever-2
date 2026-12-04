import { fightFxAt, FIGHT } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { BLOWS } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/cursor/film/blows'
console.log(BLOWS.map((b) => b.kind).filter((k, i, a) => a.indexOf(k) === i))
for (const f of [9038, 9039, 9044, 9045, 9046]) console.log(f, JSON.stringify(fightFxAt(f).hits.map((h) => ({ x: Math.round(h.x), y: Math.round(h.y), z: Math.round(h.z), r: Math.round(h.r), front: h.front, big: h.big }))))
let n = 0
for (let f = FIGHT.from; f < FIGHT.until; f++) { const h = fightFxAt(f).hits.filter((h) => h.r === 9 && h.front && h.life === 1); if (h.length && !BLOWS.some((b) => b.frame === f)) { n++; console.log('star with no blow on', f) } }
console.log('frames', n)

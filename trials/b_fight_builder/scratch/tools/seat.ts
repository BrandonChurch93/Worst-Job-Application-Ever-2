import { fightContacts } from '../../fight-wt/src/boss/fight/choreo'
import { hullPointAt, leanAt, BODY } from '../../fight-wt/src/boss/film/top'
import { bossPlaceAt } from '../../fight-wt/src/boss/film/act'
import { K } from '../../fight-wt/src/boss/look1/pose'
console.log('K', K, 'risen px', BODY.risen * K, 'crown', JSON.stringify(BODY.crown), 'helm', JSON.stringify(BODY.helm))
for (const c of fightContacts()) {
  const L = leanAt(c.frame), b = bossPlaceAt(c.frame)
  const dx = c.x - b.x, dy = c.y - b.y, h = b.heading
  const fwd = dx * Math.cos(h) + dy * Math.sin(h), left = dx * Math.sin(h) - dy * Math.cos(h)
  console.log(c.frame, c.kind.padEnd(5), `page (${c.x.toFixed(0)}, ${c.y.toFixed(0)}, ${c.z.toFixed(0)})`, `ahead ${fwd.toFixed(0)} left ${left.toFixed(0)}`, `| heading ${h.toFixed(2)} sway x ${(L.x - b.x).toFixed(1)} y ${(L.y - b.y).toFixed(1)} pitch ${L.pitch.toFixed(3)} risen ${(L.risen * K).toFixed(1)}`)
}

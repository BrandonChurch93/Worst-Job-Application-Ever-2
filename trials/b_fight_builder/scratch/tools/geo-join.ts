import { bossPlaceAt } from '../../fight-join/src/boss/film/act'
import { BODY, bladesAt, feetAt, hullPointAt, legsAt, leanAt, reachAt } from '../../fight-join/src/boss/film/top'
const r = (v: readonly number[]): string => v.map((x) => x.toFixed(0)).join(',')
for (const f of [8868, 9040, 9464]) {
  const at = bossPlaceAt(f), L = leanAt(f)
  console.log(`frame ${f} place ${at.x.toFixed(0)},${at.y.toFixed(0)} heading ${at.heading.toFixed(2)} risen ${L.risen.toFixed(0)} pitch ${L.pitch.toFixed(2)}`)
  console.log(' feet', feetAt(f).map((p) => `${p.x.toFixed(0)},${p.y.toFixed(0)}`).join(' | '))
  for (const [i, l] of legsAt(f).entries()) console.log(` leg ${i} hip ${r(l.hip)} knee ${r(l.knee)} spike ${r(l.spike)} foot ${r(l.foot)}`)
  console.log(' blades', bladesAt(f).map((b) => `${r(b.root)}>${r(b.tip)}`).join(' | '))
  console.log(' reach', JSON.stringify(reachAt(f)))
  for (const [n, p] of Object.entries({ faceLamp: [154, -36, 212], crown: [120, 0, 237], deck: [-18, 38, 121], coil: [0, 0, 186], breech: [-100, 0, 189], tail: [-165, 0, 150], flankS: [0, -49, 100], belly: [0, 0, 60] })) console.log(` ${n} ${r(hullPointAt(f, p[0]!, p[1]!, p[2]!))}`)
}
console.log(JSON.stringify(BODY).slice(0, 600))

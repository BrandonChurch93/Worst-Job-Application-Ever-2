import { fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/fight/choreo'
import { legsAt, bladesAt } from '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/film/top'
import { swipeAt } from '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/film/act'
const a = +process.argv[2]!, b = +process.argv[3]!
for (let f = a; f <= b; f++) {
  const pl = fightPlaceAt(f)!, L: any = legsAt(f)[0], s = swipeAt(f)
  console.log(f, 'him', pl.map((v) => v.toFixed(0)).join(','), 'leg0 foot', L.foot.map((v: number) => v.toFixed(0)).join(','), 'knee', L.knee.map((v: number) => v.toFixed(0)).join(','), 'spike', L.spike.map((v: number) => v.toFixed(0)).join(','), s ? 'swipe k ' + s.k.toFixed(2) : '')
}
console.log(Object.keys(legsAt(9190)[0] as any))

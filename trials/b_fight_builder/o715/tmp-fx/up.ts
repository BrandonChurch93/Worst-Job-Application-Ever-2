import { fightPlaceAt, fightContacts, fightFxAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { hullPointAt, barrelPointAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/top'
const r = (v: readonly number[]) => v.map(x => Math.round(x)).join(',')
for (const f of [9183, 9198, 9200, 9202]) {
  console.log(f, 'lamp', r(hullPointAt(f, 154, 0, 159)), 'seat', r(hullPointAt(f, 154, -27, 160)), 'brow', r(hullPointAt(f, 154, -30, 207)), 'he', r(fightPlaceAt(f)!), 'muzzle', r(barrelPointAt(f, 275, 0, 158)))
}
console.log(JSON.stringify(fightContacts().filter((c: any) => c.frame >= 9180 && c.frame <= 9200)).slice(0, 900))
console.log(JSON.stringify(fightFxAt(9200)).slice(0, 600))

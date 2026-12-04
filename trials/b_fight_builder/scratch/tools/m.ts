import { fightPlaceIn, fightContacts } from '../../fight-wt/src/boss/fight/choreo'
for (const f of [9039, 9097, 9103, 9125, 9132, 9139, 9147, 9154]) console.log(f, fightPlaceIn(f)!.map(Math.round).join(','), JSON.stringify(fightContacts().filter((c) => c.frame === f).map((c) => [c.kind, Math.round(c.x), Math.round(c.y), Math.round(c.z), c.force])))

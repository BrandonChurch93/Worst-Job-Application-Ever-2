import { fightPlaceAt, fightContacts } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
const r = (v: readonly number[]) => v.map((x) => Math.round(x)).join(', ')
for (const f of [8944, 8946, 9021, 9023, 9025, 9198, 9200, 9219, 9249, 9565, 9599, 9601, 9607, 9613, 9616, 9620, 9627, 9633, 9635, 9638, 9644, 9650, 9666]) console.log(f, 'he', r(fightPlaceAt(f)!))
for (const c of fightContacts().filter((c) => [9200, 9219, 9249].includes(c.frame))) console.log(c.frame, c.kind, r([c.x, c.y, c.z]))

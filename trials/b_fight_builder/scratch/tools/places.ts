// The arrow's REAL place at every cue, from the keyed poses: npx vite-node ../fight/tools/places.ts [fromBar toBar]
import { CUES, SCORE } from '../../fight-wt/src/boss/fight/score'
import { fightPlaceAt, fightContacts } from '../../fight-wt/src/boss/fight/choreo'
const a = Number(process.argv[2] ?? 42), b = Number(process.argv[3] ?? 71)
const hits = fightContacts()
for (const c of CUES) {
  const bar = Number(String(c.at).split('.')[0])
  if (bar < a || bar > b) continue
  const f = SCORE.base + c.d, p = fightPlaceAt(f)!
  const h = hits.filter((x) => x.frame === f).map((x) => `${x.kind} at (${Math.round(x.x)}, ${Math.round(x.y)}, ${Math.round(x.z)}) force ${x.force}`).join('; ')
  console.log(`${c.at} | ${f} | planned ${c.arrow[0]}, ${c.arrow[1]} | REAL ${Math.round(p[0])}, ${Math.round(p[1])}, up ${Math.round(p[2])}${h ? ' | ' + h : ''}`)
}

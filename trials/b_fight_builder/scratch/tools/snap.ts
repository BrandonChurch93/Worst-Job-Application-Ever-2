import { fightPoseIn, FIGHT } from '../../fight-wt/src/boss/fight/choreo'
const TAU = Math.PI * 2; const lim = Number(process.argv[2] ?? 20)
let was: number | null = null; const o: string[] = []; let n = 0
for (let f = 8868; f < FIGHT.until; f++) { const p = fightPoseIn(f) as any; if (!p) { was = null; continue } const l = p.lean ?? 0
  if (was !== null) { let d = l - was; d -= Math.round(d / TAU) * TAU; const g = Math.abs((d * 180) / Math.PI); if (g > lim) { o.push(`${f}:${Math.round(g)}`); n++ } }
  was = l }
console.log('frames over', lim, 'degrees:', n); console.log(o.join(' '))

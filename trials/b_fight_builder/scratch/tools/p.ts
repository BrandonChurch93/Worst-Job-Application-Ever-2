import { fightPoseIn } from '../../fight-wt/src/boss/fight/choreo'
const a = Number(process.argv[2] ?? 9040), b = Number(process.argv[3] ?? 9080)
let was: number | null = null; const o: string[] = []
for (let f = a; f <= b; f++) { const p = fightPoseIn(f)! as any; const l = p.lean ?? 0; o.push(`${f}:${l.toFixed(2)}${was === null ? '' : '(' + Math.round(((l - was) * 180) / Math.PI) + ')'}`); was = l }
console.log(o.join(' '))

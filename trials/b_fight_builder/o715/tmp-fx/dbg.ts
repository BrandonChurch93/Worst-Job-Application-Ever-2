import { fightFxAt, fightCarryAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { BLOWS } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/cursor/film/blows'
const f = Number(process.argv[2])
console.log(JSON.stringify(BLOWS.filter((b) => b.frame === f)), fightCarryAt(f), JSON.stringify(fightFxAt(f).hits))

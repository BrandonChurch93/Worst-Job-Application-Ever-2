import { fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
for (const f of process.argv.slice(2).map(Number)) { const p = fightPoseAt(f)!; console.log(f, (p.x + p.hands[0]![0]).toFixed(0), (p.ground + p.hands[0]![1]).toFixed(0), p.ground) }

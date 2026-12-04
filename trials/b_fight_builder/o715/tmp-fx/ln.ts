import { fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
console.log([9039, 9044, 9045, 9046, 9047, 9048, 9049, 9050].map((f) => f + ' ' + fightPoseAt(f)!.lean.toFixed(3)).join(' | '))

import { powerFoot, powerHigh } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/finish/acting'
import { START, fightPlaceAt, fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { bossPlaceAt, bossStandAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/act'
console.log('powerFoot', powerFoot(), 'high 8867', powerHigh(8867), 'START', START, fightPlaceAt(8868))
for (const f of [8868, 8944, 9000, 9165, 9219, 9342, 9364, 9386, 9400, 9458, 9550, 9558, 9580, 9607]) console.log(f, JSON.stringify(bossPlaceAt(f)), JSON.stringify(bossStandAt(f)))

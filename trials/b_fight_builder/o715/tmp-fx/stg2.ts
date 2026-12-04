import { stateAt } from '/home/user/workspace/wja-scratch/c8/fight-tmp/src/boss/film/act'
import { staggerAt } from '/home/user/workspace/wja-scratch/c8/fight-tmp/src/boss/film/blows-answer'
import { leanAt, barrelPointAt, hullPointAt } from '/home/user/workspace/wja-scratch/c8/fight-tmp/src/boss/film/top'
for (const f of [9536, 9542, 9544, 9546, 9552]) console.log(f, JSON.stringify(staggerAt(f)), JSON.stringify(leanAt(f)), 'sag', (stateAt(f) as any).sag, barrelPointAt(f, -120, 0, 189).map((v) => v.toFixed(0)).join(','), hullPointAt(f, -120, 0, 189).map((v) => v.toFixed(0)).join(','))

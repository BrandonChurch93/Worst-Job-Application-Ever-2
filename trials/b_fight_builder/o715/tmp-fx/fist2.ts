import { fightPoseAt, fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
for (const f of [9039, 9044, 9045, 9046]) { const p = fightPoseAt(f)!; console.log(f, 'pose.x', p.x.toFixed(1), 'y', p.y.toFixed(1), 'lift', (p as any).lift?.toFixed?.(1), 'hip', p.hip, 'place', fightPlaceAt(f)!.map((v) => v.toFixed(1)).join(','), 'dir', (p as any).dir) }

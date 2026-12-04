import { fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { shoulderOf } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/cursor/stand/rig'
const r = (v: readonly number[]) => v.map(x => Math.round(x)).join(',')
for (const f of process.argv.slice(2).map(Number)) { const p = fightPoseAt(f)!; console.log(f, 'lean', p.lean.toFixed(2), 'hip', r(p.hip), 'sh', r(shoulderOf(p, 0)), r(shoulderOf(p, 1)), 'hands', r(p.hands[0]), r(p.hands[1]), 'grip', p.grip.join(','), 'strain', p.strain, 'taut', (p as any).taut) }

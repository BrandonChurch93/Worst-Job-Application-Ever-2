import { fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
for (const f of process.argv.slice(2).map(Number)) { const p = fightPoseAt(f)!; console.log(f, 'hip', JSON.stringify(p.hip), 'feet', JSON.stringify(p.feet.map((v) => v.map((n) => Math.round(n)))), 'pitch', JSON.stringify((p as any).pitch), 'lean', p.lean.toFixed(2)) }

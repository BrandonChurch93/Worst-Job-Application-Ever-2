import { hullPointAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/top'
for (const f of process.argv.slice(2).map(Number)) { const p = hullPointAt(f, 160, -10, 205) as any; console.log(f, JSON.stringify(p)) }

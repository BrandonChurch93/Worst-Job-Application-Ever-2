const { fightPoseAt, fightPlaceAt } = await import(process.cwd() + '/src/boss/fight/choreo.ts')
for (const f of [9039, 9094, 9097, 9099, 9103]) { const p = fightPoseAt(f); const { hands, feet, bend, ...rest } = p; console.log(f, JSON.stringify(rest, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v), JSON.stringify(fightPlaceAt(f).map((v: number) => Math.round(v)))) }

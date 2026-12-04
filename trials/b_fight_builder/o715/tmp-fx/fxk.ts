const { fightFxAt } = await import(process.cwd() + '/src/boss/fight/choreo.ts')
for (const f of [9039, 9097, 9098, 9099, 9100]) console.log(f, JSON.stringify(fightFxAt(f)).slice(0, 700))

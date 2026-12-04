const { fightCallAt } = await import(process.cwd() + '/src/boss/fight/calls.ts')
console.log(JSON.stringify(fightCallAt('44.1')))

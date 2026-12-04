const { bossAt } = await import(process.cwd() + '/src/boss/fight/choreo.ts')
console.log(JSON.stringify(bossAt(9039)), JSON.stringify(bossAt(9097)))

const { fightCalls } = await import(process.cwd() + '/src/boss/fight/calls.ts')
console.log(fightCalls().map((r: any) => `${r.frame}=${r.bar}`).join(' '))

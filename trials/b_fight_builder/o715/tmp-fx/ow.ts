const { frameAt } = await import(process.cwd() + '/src/boss/fight/score.ts')
console.log(['44.1', '44.2', '44.2e', '44.2+', '44.2a', '44.3', '46.1', '46.2', '46.3', '47.1', '47.2+', '47.4', '48.1', '48.3', '52.3', '55.3', '63.4', '65.1', '65.3'].map((b) => frameAt(b)).join(' '))

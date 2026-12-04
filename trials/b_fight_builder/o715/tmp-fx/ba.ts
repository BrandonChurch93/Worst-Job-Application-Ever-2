const { bossAt } = await import(process.cwd() + '/src/boss/fight/choreo.ts')
const { frameAt } = await import(process.cwd() + '/src/boss/fight/score.ts')
for (const b of ['69.1', '69.2+', '69.3', '69.4', '70.1']) { let f; try { f = frameAt(b) } catch { continue } const p = bossAt(f); console.log(b, f, p.x.toFixed(1), p.y.toFixed(1)) }
for (const f of [11997, 12000, 12004, 12008, 12011, 12014]) { const p = bossAt(f); console.log(f, p.x.toFixed(1), p.y.toFixed(1)) }

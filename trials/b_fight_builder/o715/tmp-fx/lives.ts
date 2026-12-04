const { fightFxAt, fightContacts, fightPoseAt } = await import(process.cwd() + '/src/boss/fight/choreo.ts')
for (const c of fightContacts()) { const h = fightFxAt(c.frame).hits.find((h: any) => h.big); if (h) console.log(c.frame, c.kind, c.force, 'r', h.r.toFixed(1), 'life', h.life, 'back', h.back) }
for (const f of [9037,9038,9039,9040,9041,9042]) { const p = fightPoseAt(f); console.log(f, p.x.toFixed(1), p.y.toFixed(1), JSON.stringify(p.hip), p.lean.toFixed(2), JSON.stringify(p.hands), p.stretch) }
console.log(fightFxAt(9040).sparks.length, fightFxAt(9039).sparks.length, fightFxAt(9044).sparks.length)

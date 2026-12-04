const { fightCalls } = await import(process.cwd() + '/src/boss/fight/calls.ts')
const { fightContacts } = await import(process.cwd() + '/src/boss/fight/choreo.ts')
const fs = await import('node:fs')
const rows = fightCalls(); console.log('rows', rows.length, 'contacts', fightContacts().length, 'bars unique', new Set(rows.map((k: any) => k.bar)).size)
const A = JSON.parse(fs.readFileSync('/tmp/fxB/A-calls.json', 'utf8')), B = JSON.parse(fs.readFileSync('/tmp/fxB/B-calls.json', 'utf8'))
for (const o of [...A, ...B]) { const n = rows.find((k: any) => k.frame === o.frame); const same = n && ['bar', 'kind', 'force'].every((k) => n[k] === o[k]) && JSON.stringify(n.from) === JSON.stringify(o.from) && JSON.stringify(n.hit) === JSON.stringify(o.hit) && JSON.stringify(n.at) === JSON.stringify(o.at); console.log(o.frame, o.bar, same ? 'same' : 'DIFF ' + JSON.stringify(n), '|', o.answer, '->', n?.answer) }
console.log(fightContacts().filter((c: any) => !rows.some((k: any) => k.frame === c.frame)).map((c: any) => c.frame + ' ' + c.kind).join(', '))

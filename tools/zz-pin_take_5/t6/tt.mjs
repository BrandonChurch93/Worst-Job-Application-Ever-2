import { readFileSync } from 'node:fs'
const t = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const want = ['signHit', 'steelOut', 'shot4.4', 'kickBack', 'steelHit', 'lampsOut', 'steelHome', 'flipperOn', 'click2', 'click3', 'hqStrike', 'out']
console.log(Object.keys(t.names[0]).join(','), '|', t.names.filter((e) => want.includes(e.name)).map((e) => e.name + ' ' + e.n + (e.t !== undefined ? ' (t ' + (e.t * 60).toFixed(3) + ')' : '')).join(', '), '| length', t.length)

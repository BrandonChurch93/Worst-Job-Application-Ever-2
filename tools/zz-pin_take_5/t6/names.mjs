// scratch: node out/t6/names.mjs <take.json> [<other take.json>]  — names with frames, clicks even or odd, span 5 from click3
import { readFileSync } from 'node:fs'
const t = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const o = process.argv[3] ? JSON.parse(readFileSync(process.argv[3], 'utf8')) : null
const N = (x) => Object.fromEntries(x.names.map((e) => [e.name, e.n]))
const a = N(t), b = o ? N(o) : {}
console.log('length', t.length, 'clock', JSON.stringify(t.clock))
console.log(t.names.map((e) => e.name + ' ' + e.n + (o && b[e.name] !== undefined && b[e.name] !== e.n ? ' (' + (e.n - b[e.name]) + ')' : o && b[e.name] === undefined ? ' (NEW)' : '')).join(', '))
if (o) console.log('GONE:', Object.keys(b).filter((k) => a[k] === undefined).join(', ') || 'none')
for (const k of ['click1', 'click2', 'click3', 'hqStrike']) console.log(k, a[k], a[k] % 2 ? 'ODD' : 'even')
const c3 = a.click3, c2 = a.click2
console.log('from click2:', ['catchHeld', 'shot4.5', 'doorLit', 'windUp', 'click3'].map((k) => k + ' +' + (a[k] - c2)).join(', '))
console.log('from click3:', ['s05', 'rampOn', 'rampThrow', 'arcTop', 'shot5.4', 'hqStrike', 'doorTorn', 'hqDoorsIn', 'window.1', 'window.6', 'windowsRoof', 'winLand', 'drainIn', 'pipeIn', 'shot5.6', 'out'].map((k) => k + ' +' + (a[k] - c3)).join(', '))
console.log('causes:', t.causes.map((c) => c.name + ' ' + c.n0 + '-' + c.n1).join(', '))

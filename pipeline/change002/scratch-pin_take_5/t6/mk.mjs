// HARNESS (scratch, never committed). node out/t6/mk.mjs <dir> [genSource] ['{"planKey":value,...}']
// Makes <dir>/gen.mjs (the builder's generator, or a changed copy of it, reading <dir>/plan.json and writing <dir>/take.json)
// and <dir>/law.mjs (his speed check reading <dir>/plan.json and <dir>/take.json). The take's own files are never written.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const root = '/home/user/workspace/film'
const dir = root + '/' + process.argv[2]
mkdirSync(dir, { recursive: true })
const src = process.argv[3] && process.argv[3] !== '-' ? process.argv[3] : root + '/pipeline/change002/pinball-take.mjs'
const over = JSON.parse(process.argv[4] ?? '{}')
const plan = JSON.parse(readFileSync(root + '/src/scenes/pinball/take-plan.json', 'utf8'))
for (const [k, v] of Object.entries(over)) { if (!plan[k]) plan[k] = { v, what: 'scratch' }; else plan[k].v = v }
writeFileSync(dir + '/plan.json', JSON.stringify(plan, null, 1))
let s = readFileSync(src, 'utf8')
const swap = (a, b) => { if (!s.includes(a)) throw new Error('The generator no longer holds: ' + a.slice(0, 60)); s = s.split(a).join(b) }
swap("from './pinball-sim.mjs'", `from '${root}/pipeline/change002/pinball-sim.mjs'`)
swap("from './pinball-take-span5.mjs'", `from '${root}/pipeline/change002/pinball-take-span5.mjs'`)
swap("const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", `const root = '${root}'`)
swap("readFileSync(root + '/src/scenes/pinball/take-plan.json'", `readFileSync('${dir}/plan.json'`)
swap("writeFileSync(root + '/src/scenes/pinball/take.json'", `writeFileSync('${dir}/take.json'`)
if (s.includes("/src/scenes/pinball/take.json'")) throw new Error('The copy would still write the take')
writeFileSync(dir + '/gen.mjs', s)
let w = readFileSync(root + '/pipeline/change002/pinball-law7.mjs', 'utf8')
const swapW = (a, b) => { if (!w.includes(a)) throw new Error('The check no longer holds: ' + a.slice(0, 60)); w = w.split(a).join(b) }
swapW("const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", `const root = '${root}'\nconst redirect = { name: 't6-take', enforce: 'pre', resolveId(id, from) { if (id.endsWith('take.json') && from && from.endsWith('kit/path.ts')) return '${dir}/take.json' } }`)
swapW("appType: 'custom'", "plugins: [redirect], appType: 'custom'")
swapW("readFileSync(root + '/src/scenes/pinball/take-plan.json'", `readFileSync('${dir}/plan.json'`)
writeFileSync(dir + '/law.mjs', w)
console.log('written', dir)

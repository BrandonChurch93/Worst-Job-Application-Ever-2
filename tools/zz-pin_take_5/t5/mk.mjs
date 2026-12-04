// HARNESS (scratch, never committed): a patched copy of the builder's generator and of his speed check, both writing to out/t5 only.
// The take's file src/scenes/pinball/take.json is never written by it. My span is called after the builder's true click3.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
let s = readFileSync(root + '/pipeline/change002/pinball-take.mjs', 'utf8')
const swap = (a, b) => { if (!s.includes(a)) throw new Error('The generator no longer holds: ' + a.slice(0, 60)); s = s.replace(a, b) }
swap("import { makeSim } from './pinball-sim.mjs'", `import { makeSim } from '${root}/pipeline/change002/pinball-sim.mjs'\nimport { span5 } from '${root}/pipeline/change002/pinball-take-span5.mjs'`)
swap("const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", `const root = '${root}'`)
swap("legs.push({ t: tEnd, k: 'hold', st: 'held', p: [pClick3[0], pClick3[1], zStreet] })", `
// THE JOIN as the builder laid it down: one call after click3, on the true click3
const H = { L, S, P, g, fps, R, legs, tracks, causes, notes, name, roll, meet, turned, ride, frame, until, timeAt, add, sub, dot, len, unit, angle, root1, f3 }
const r5 = span5(H, { t: tClick3, p: pClick3, th: S.thing(2, flipS.id), n: lineAt(L.FLIP.up + P.windDown).n })
legs.push({ t: r5.tEnd, k: 'hold', st: 'end', p: r5.pEnd })
`)
swap('const length = frame(tEnd) + P.s05After', 'const length = frame(r5.tEnd)')
swap("['s05', nClick2 + P.click3After + P.s05After, 'border']]", "...r5.cuts]")
swap("writeFileSync(root + '/src/scenes/pinball/take.json'", "writeFileSync(root + '/out/t5/take.json'")
if (s.includes("/src/scenes/pinball/take.json'")) throw new Error('The copy would still write the take')
writeFileSync(here + '/gen.mjs', s)
let w = readFileSync(root + '/pipeline/change002/pinball-law7.mjs', 'utf8')
const swapW = (a, b) => { if (!w.includes(a)) throw new Error('The check no longer holds: ' + a.slice(0, 60)); w = w.replace(a, b) }
swapW("const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", `const root = '${root}'\nconst redirect = { name: 't5-take', enforce: 'pre', resolveId(id, from) { if (id.endsWith('take.json') && from && from.endsWith('kit/path.ts')) return '${root}/out/t5/take.json' } }`)
swapW("appType: 'custom'", "plugins: [redirect], appType: 'custom'")
writeFileSync(here + '/law.mjs', w)
console.log('written gen.mjs and law.mjs')

import { readFileSync } from 'node:fs'
import { at, has } from '../clock'
import { take } from '../kit/path'
import { partsAt } from '../kit/table-parts'
const src = readFileSync('src/scenes/pinball/kit/table-parts.ts', 'utf8')
const code = src.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n')
const names = new Set<string>()
for (const m of code.matchAll(/'([A-Za-z][A-Za-z0-9]*(?:\.[0-9])?)'/g)) names.add(m[1]!)
const all = new Set(take.names.map((x: { name: string }) => x.name))
const read = [...names].filter((n) => new RegExp(`(?:at|has|secondsSince)\\('${n.replace('.', '\\.')}'`).test(code) || /^(window\.[1-4]|panesOut|windowsRoof)$/.test(n))
console.log('frames', (take as any).frames ?? (take as any).length, 'names', all.size)
console.log('ANSWER:', read.filter((n) => has(n)).map((n) => `${n} ${at(n)}`).join(', '))
console.log('ABSENT:', read.filter((n) => !has(n)).join(', '))
let bad = 0
for (let n = 0; n < 678; n++) { try { partsAt(n) } catch (e) { bad++; if (bad < 4) console.log('THROWS', n, String(e).slice(0, 160)) } }
console.log('partsAt threw on', bad, 'of 678 frames')

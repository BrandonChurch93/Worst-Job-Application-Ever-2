import { readFileSync } from 'node:fs'
import { has, at } from '../clock'
const code = readFileSync('src/scenes/pinball/kit/table-parts.ts', 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n')
const names = new Set<string>()
for (const m of code.matchAll(/'([a-z][A-Za-z0-9]*(?:\.[0-9])?)'/g)) names.add(m[1]!)
const yes = [...names].filter((n) => has(n))
console.log('IN THE TAKE:', yes.map((n) => `${n} ${at(n)}`).join(', '))
const called = [...names].filter((n) => !has(n) && new RegExp(`(?:at|has|ago|secondsSince|since)\\('${n.replace('.', '\\.')}'|(?:name|else|front|from|to|on|until): '${n.replace('.', '\\.')}'`).test(code))
console.log('ASKED AND ABSENT:', called.join(', '))

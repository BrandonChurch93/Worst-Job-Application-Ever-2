// Writes blows.ts, parries.ts (and an empty seats.ts) of a tree from the fight's own contacts. Run from that tree: npx vite-node ../fight/tools/gen2.ts
import { readFileSync, writeFileSync } from 'node:fs'
const root = process.cwd() + '/'
const { fightContacts } = await import(root + 'src/boss/fight/choreo.ts')
const cs = fightContacts() as { frame: number; kind: string; x: number; y: number; z: number; from: [number, number]; force: number; struck?: { what: string; to: [number, number]; lands: number } }[]
const rows = cs.filter((c) => c.kind !== 'parry').map((c) => `  { frame: ${c.frame}, x: ${Math.round(c.x)}, y: ${Math.round(c.y)}, z: ${Math.round(c.z)}, from: [${+c.from[0].toFixed(3)}, ${+c.from[1].toFixed(3)}], kind: '${c.kind}', force: ${+c.force.toFixed(2)} }`)
let s = readFileSync(root + 'src/cursor/film/blows.ts', 'utf8')
s = s.slice(0, s.indexOf('export const BLOWS')) + 'export const BLOWS: readonly Blow[] = [\n' + rows.join(',\n') + '\n]\n'
writeFileSync(root + 'src/cursor/film/blows.ts', s)
const prow = cs.filter((c) => c.kind === 'parry' && c.struck).map((c) => `  { frame: ${c.frame}, what: '${c.struck?.what ?? 'shot'}', x: ${Math.round(c.x)}, y: ${Math.round(c.y)}, z: ${Math.round(c.z)}, to: [${Math.round(c.struck?.to[0] ?? c.x)}, ${c.struck?.to[1] ?? Math.round(c.y)}], lands: ${c.struck?.lands ?? c.frame} }`)
let q = readFileSync(root + 'src/boss/fight/parries.ts', 'utf8')
q = q.slice(0, q.indexOf('export const PARRIES')) + 'export const PARRIES: readonly Parry[] = [\n' + prow.join(',\n') + '\n]\n'
writeFileSync(root + 'src/boss/fight/parries.ts', q)
console.log('rows', rows.length, 'parries', prow.length)

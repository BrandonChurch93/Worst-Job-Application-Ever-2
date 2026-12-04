import { readFileSync, writeFileSync } from 'node:fs'
import { fightContacts } from '../../fight-join/src/boss/fight/choreo'
import { BLOWS } from '../../fight-join/src/cursor/film/blows'
import { PARRIES } from '../../fight-join/src/boss/fight/parries'
const root = '/home/user/workspace/wja-scratch/c8/fight-join/'
const old = new Map(BLOWS.map((b) => [b.frame, b]))
const cs = fightContacts()
const rows = cs.filter((c) => c.kind !== 'parry').map((c) => {
  const o = old.get(c.frame)
  if (!o) throw new Error('no row ' + c.frame)
  return `  { frame: ${c.frame}, x: ${Math.round(c.x)}, y: ${Math.round(c.y)}, z: ${Math.round(c.z)}, from: [${+c.from[0].toFixed(3)}, ${+c.from[1].toFixed(3)}], kind: '${o.kind}', force: ${o.force}${o.down !== undefined ? `, down: ${o.down}` : ''} }`
})
if (rows.length !== BLOWS.length) throw new Error(`rows ${rows.length} of ${BLOWS.length}`)
let s = readFileSync(root + 'src/cursor/film/blows.ts', 'utf8')
s = s.slice(0, s.indexOf('export const BLOWS')) + 'export const BLOWS: readonly Blow[] = [\n' + rows.join(',\n') + '\n]\n'
writeFileSync(root + 'src/cursor/film/blows.ts', s)
const pold = new Map(PARRIES.map((b) => [b.frame, b]))
const prow = cs.filter((c) => c.kind === 'parry').map((c) => {
  const o = pold.get(c.frame)
  if (!o) throw new Error('no parry ' + c.frame)
  return `  { frame: ${c.frame}, what: '${o.what}', x: ${Math.round(c.x)}, y: ${Math.round(c.y)}, z: ${Math.round(c.z)}, to: [${o.to[0]}, ${o.to[1]}], lands: ${o.lands} }`
})
if (prow.length !== PARRIES.length) throw new Error(`parries ${prow.length} of ${PARRIES.length}`)
let q = readFileSync(root + 'src/boss/fight/parries.ts', 'utf8')
q = q.slice(0, q.indexOf('export const PARRIES')) + 'export const PARRIES: readonly Parry[] = [\n' + prow.join(',\n') + '\n]\n'
writeFileSync(root + 'src/boss/fight/parries.ts', q)
console.log('rows', rows.length, 'parries', prow.length)

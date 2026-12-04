// Asks the boss where every seat of the fight is, and writes src/boss/fight/seats.ts. Run, then gen.ts (BLOWS, PARRIES), then this again until it says 0 moved.
import fs from 'node:fs'
import { fightAsks } from '../../fight-join/src/boss/fight/choreo'
import { SEATS } from '../../fight-join/src/boss/fight/seats'
import { barrelPointAt, hullPointAt } from '../../fight-join/src/boss/film/top'
const file = '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/fight/seats.ts'
const src = fs.readFileSync(file, 'utf8')
const rows: string[] = []
let moved = 0, most = 0
for (const a of fightAsks().sort((p, q) => p.frame - q.frame || p.key.localeCompare(q.key))) {
  const p = (a.barrel ? barrelPointAt : hullPointAt)(a.frame, a.fwd, a.left, a.up).map((v) => Math.round(v * 10) / 10)
  const old = SEATS[a.key]
  const d = old ? Math.hypot(p[0]! - old[0], p[1]! - old[1], p[2]! - old[2]) : Infinity
  if (d > 0.05) moved++
  if (d !== Infinity) most = Math.max(most, d)
  rows.push(`  '${a.key}': [${p.join(', ')}],`)
}
fs.writeFileSync(file, src.slice(0, src.indexOf('export const SEATS')) + `export const SEATS: Readonly<Record<string, readonly [number, number, number]>> = {\n${rows.join('\n')}\n}\n`)
console.log(`seats ${rows.length} moved ${moved} most ${most.toFixed(1)} px`)

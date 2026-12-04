import { fightContacts, bossAt } from '../../fight-wt/src/boss/fight/choreo'
import { BLOWS } from '../../fight-wt/src/cursor/film/blows'
const head = (f: number): number => (f < 9000 ? -3.11 : f < 9330 ? 0 : f >= 9458 ? -0.45 : NaN)
const old = new Map(BLOWS.map((b) => [b.frame, b]))
const rows: string[] = []
for (const c of fightContacts()) {
  const b = bossAt(c.frame), h = head(c.frame)
  const dx = c.x - b.x, dy = c.y - b.y
  const fwd = dx * Math.cos(h) + dy * Math.sin(h), left = dx * Math.sin(h) - dy * Math.cos(h)
  console.log(c.frame, c.kind.padEnd(5), `page (${c.x.toFixed(0)}, ${c.y.toFixed(0)}, ${c.z.toFixed(0)})`, `boss fwd ${fwd.toFixed(0)} left ${left.toFixed(0)} up ${c.z.toFixed(0)}`)
  if (c.kind !== 'parry') {
    const o = old.get(c.frame)
    if (!o) { console.log('  NO OLD ROW', c.frame); continue }
    rows.push(`  { frame: ${c.frame}, x: ${Math.round(c.x)}, y: ${Math.round(c.y)}, z: ${Math.round(c.z)}, from: [${+c.from[0].toFixed(3)}, ${+c.from[1].toFixed(3)}], kind: '${o.kind}', force: ${o.force}${o.down !== undefined ? `, down: ${o.down}` : ''} },`)
  }
}
console.log(rows.join('\n'))

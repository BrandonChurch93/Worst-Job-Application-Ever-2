// Scratch probe (never wired): for the lay in take.json, on each catch of the door that the take names: where he lies round the post, where
// each of the four wings stands (degrees round the post from the table's right, growing down the table), which wing is nearest behind him
// and which nearest ahead of him the way the door last turned, and which wing the kit marks.
import { at, has } from '../clock'
import { ballAt } from '../kit/path'
import { doorTurn, partsAt } from '../kit/table-parts'
import { DOOR } from '../../../table/real/models/corporate/revolving'
import { holdOf } from '../../../table/layout'
const deg = (r: number): number => ((((-r * 180) / Math.PI) % 360) + 360) % 360
const turn = (d: number): number => ((d % 360) + 360) % 360
const c = holdOf('corporate.revolving').c
const marked = has('goldStrike') ? partsAt(at('goldStrike') - 1).wear?.[0] ?? -1 : -1
const out: string[] = ['marked ' + marked]
for (const name of ['doorCatch', 'doorCatch.2', 'doorCatch.3', 'doorCatch.4', 'doorCatch.5', 'doorCatch.6']) {
  if (!has(name)) continue
  const n = at(name)
  const b = ballAt(n)
  const him = turn((Math.atan2(b.y - c[1]!, b.x - c[0]!) * 180) / Math.PI)
  const wings = [0, 1, 2, 3].map((k) => deg(DOOR.rest - doorTurn(n) + (k * Math.PI) / 2))
  // The way the wings' angle last moved before the catch: over 0 growing.
  let way = 0
  for (let g = n; g > 0 && way === 0; g--) { const d = turn(deg(-doorTurn(g)) - deg(-doorTurn(g - 1)) + 180) - 180; if (Math.abs(d) > 0.01) way = Math.sign(d) }
  const gap = wings.map((w) => turn((him - w) * (way || 1)))
  const behind = gap.indexOf(Math.min(...gap))
  const ahead = gap.indexOf(Math.max(...gap))
  out.push(`${name} (${n}): he at ${him.toFixed(1)}; wings ${wings.map((w, k) => k + ':' + w.toFixed(1)).join(' ')}; way ${way}; behind him wing ${behind} by ${gap[behind]!.toFixed(1)}, ahead wing ${ahead} by ${(360 - gap[ahead]!).toFixed(1)}`)
}
console.log(out.join('\n'))

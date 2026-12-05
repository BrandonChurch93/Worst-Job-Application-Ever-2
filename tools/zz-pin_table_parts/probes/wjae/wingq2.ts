// Scratch probe (never wired): one line for the lay in take.json: the wing the kit marks, where it stands on the frames of five names (degrees
// round the post from the table's right, growing down the table), how far behind him it is there, and how many wings are torn away there.
import { at, has } from '../clock'
import { ballAt } from '../kit/path'
import { doorTurn, partsAt } from '../kit/table-parts'
import { DOOR } from '../../../table/real/models/corporate/revolving'
import { holdOf } from '../../../table/layout'
const deg = (r: number): number => ((((-r * 180) / Math.PI) % 360) + 360) % 360
const c = holdOf('corporate.revolving').c
const k = has('goldStrike') ? partsAt(at('goldStrike') - 1).wear?.[0] ?? partsAt(at('wingGone')).wear?.[0] ?? -1 : -1
const out: string[] = ['marked ' + k]
for (const name of ['doorCatch.3', 'doorCatch.4', 'doorCatch.5', 'doorCatch.6', 'goldStrike']) {
  const n = at(name)
  const b = ballAt(n)
  const wing = deg(DOOR.rest - doorTurn(n) + (k * Math.PI) / 2)
  const him = (((Math.atan2(b.y - c[1]!, b.x - c[0]!) * 180) / Math.PI) + 360) % 360
  const torn = (partsAt(n).wings ?? []).slice(0, 4).filter((v) => v >= 0).length
  out.push(`${name} ${wing.toFixed(1)} (${((((him - wing) % 360) + 360) % 360).toFixed(0)} behind him, torn ${torn})`)
}
console.log(out.join(' | '))

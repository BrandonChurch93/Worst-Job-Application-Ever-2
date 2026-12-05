// Scratch probe (never wired): which wing the kit marks on the lay in take.json, where each of the door's four wings stands on the frames of the
// marks' names (degrees round the post from the table's right, growing down the table), and where he is from the post on those frames.
import { at, has } from '../clock'
import { ballAt } from '../kit/path'
import { doorTurn, partsAt } from '../kit/table-parts'
import { DOOR } from '../../../table/real/models/corporate/revolving'
import { BALL, holdOf } from '../../../table/layout'
const deg = (r: number): number => ((((-r * 180) / Math.PI) % 360) + 360) % 360
const c = holdOf('corporate.revolving').c
console.log('post at', JSON.stringify(c))
for (const name of ['doorCatch.3', 'wingBent', 'doorCatch.4', 'wingHangs', 'doorCatch.5', 'capOff', 'doorCatch.6', 'wingGone', 'goldStrike']) {
  if (!has(name)) { console.log(name, 'not in the take'); continue }
  const n = at(name)
  const p = partsAt(n)
  const b = ballAt(n)
  const wings = [0, 1, 2, 3].map((k) => deg(DOOR.rest - doorTurn(n) + (k * Math.PI) / 2).toFixed(2))
  const him = (((Math.atan2(b.y - c[1]!, b.x - c[0]!) * 180) / Math.PI) + 360) % 360
  console.log(name, n, 'wings 0 to 3 at', wings.join(' '), '| marked', p.wear?.[0], 'gone flags', JSON.stringify((p.wings ?? []).slice(0, 4).map((v) => +v.toFixed(2))), '| he from the post', him.toFixed(1), 'deg', (Math.hypot(b.x - c[0]!, b.y - c[1]!)).toFixed(2), 'ball | step', (((doorTurn(n + 1) - doorTurn(n)) * 180) / Math.PI).toFixed(1), (((doorTurn(n) - doorTurn(n - 1)) * 180) / Math.PI).toFixed(1))
}
void BALL

// Scratch probe (never wired): the revolving door's step on every whole frame from four frames before his blow on it to four after the last
// release, on the take that lies as take.json, with the name that falls on each frame and how far his glass stands clear of the nearest wing.
import { at, has } from '../clock'
import { doorTurn } from '../kit/table-parts'
import { ballAt, take } from '../kit/path'
import { BALL, holdOf } from '../../../table/layout'
import { DOOR } from '../../../table/real/models/corporate/revolving'
const hub = holdOf('corporate.revolving').c
const reach = DOOR.reach / BALL, glass = 0.5 + DOOR.thick / 2 / BALL
const clear = (n: number): number => {
  const q = ballAt(n), dx = q.x - hub[0], dy = q.y - hub[1]
  let best = 99
  for (let k = 0; k < 4; k++) {
    const a = DOOR.rest + doorTurn(n) + (k * Math.PI) / 2
    const along = Math.max(0, Math.min(reach, dx * Math.cos(a) + dy * Math.sin(a)))
    best = Math.min(best, Math.hypot(dx - along * Math.cos(a), dy - along * Math.sin(a)) - glass)
  }
  return best
}
const marks = take.names.filter((x) => /^(hqStrike|doorCatch|doorFling|doorHurl|doorSling)(\.\d+)?$/.test(x.name)).sort((a, b) => at(a.name) - at(b.name))
if (!has('hqStrike')) { console.log('no hqStrike'); process.exit(0) }
const a = at(marks[0]!.name) - 4, b = at(marks[marks.length - 1]!.name) + 6
let row = '', lo = 999, hi = -999, inGlass = 0
for (let n = a; n <= b; n++) {
  const s = ((doorTurn(n) - doorTurn(n - 1)) * 180) / Math.PI
  lo = Math.min(lo, s); hi = Math.max(hi, s)
  const c = clear(n); if (c < -0.003) inGlass++
  const name = marks.filter((m) => at(m.name) === n).map((m) => m.name).join('+')
  row += `${name ? '\n' + name + ' ' : ''}${s.toFixed(0)}${c < -0.003 ? '!' : ''} `
}
console.log(row)
console.log('least step', lo.toFixed(1), 'greatest', hi.toFixed(1), '| whole frames with a wing in his glass:', inGlass)

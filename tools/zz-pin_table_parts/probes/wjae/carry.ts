// Scratch probe (never wired): on the take that lies as take.json, every carry of the revolving door by name (a catch to the next release): the
// least and the most that his glass stands clear of the nearest wing over the carry's whole frames (balls; 0 is a wing on his glass), the door's
// least and greatest step, and between carries the least clear and the door's steps.
import { at } from '../clock'
import { doorTurn, batting } from '../kit/table-parts'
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
const deg = (a: number): string => ((a * 180) / Math.PI).toFixed(1)
const marks = take.names.filter((x) => /^(hqStrike|doorCatch|doorFling|doorHurl|doorSling)(\.\d+)?$/.test(x.name)).sort((a, b) => at(a.name) - at(b.name))
console.log('batting', batting())
for (let i = 0; i + 1 < marks.length; i++) {
  const a = marks[i]!, b = marks[i + 1]!
  const carry = /^(hqStrike|doorCatch)/.test(a.name)
  let lo = 99, hi = -99, s0 = 999, s1 = -999, quarter = 99
  for (let n = at(a.name) + (carry ? 0 : 1); n <= at(b.name) - (carry ? 0 : 1); n++) { const c = clear(n); lo = Math.min(lo, c); hi = Math.max(hi, c) }
  for (let n = at(a.name) + 1; n <= at(b.name); n++) { const s = doorTurn(n) - doorTurn(n - 1); s0 = Math.min(s0, s); s1 = Math.max(s1, s) }
  for (let n = at(a.name); n <= at(b.name); n += 0.25) quarter = Math.min(quarter, clear(n))
  console.log(carry ? 'CARRY' : 'free ', a.name, at(a.name), 'to', b.name, at(b.name), '| clear', lo.toFixed(3), 'to', hi.toFixed(3), '| on quarter frames least', quarter.toFixed(3), '| door step', deg(s0), 'to', deg(s1))
}

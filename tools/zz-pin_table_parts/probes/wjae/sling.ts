// Scratch probe (never wired): the revolving door and he about its post over the sling (the take that lies as take.json): his bearing and reach
// from the post, the door's turn and its step from the frame before, and how far his glass stands clear of the nearest wing (balls; 0 is the wing
// on his glass, less than 0 a wing inside it).
import { at, has } from '../clock'
import { doorTurn, wingsTorn, doorSmear, SLING } from '../kit/table-parts'
import { ballAt } from '../kit/path'
import { BALL, holdOf } from '../../../table/layout'
import { DOOR } from '../../../table/real/models/corporate/revolving'
const hub = holdOf('corporate.revolving').c
const deg = (a: number): string => ((a * 180) / Math.PI).toFixed(1)
const reach = DOOR.reach / BALL, glass = 0.5 + DOOR.thick / 2 / BALL
console.log('names', [SLING.from, SLING.up, 'shot5.4', SLING.in, SLING.out, 'drainIn', 'out'].map((k) => `${k} ${has(k) ? at(k) : '-'}`).join(', '))
const clear = (n: number): [number, number] => {
  const q = ballAt(n), dx = q.x - hub[0], dy = q.y - hub[1]
  let best = 99, which = 0
  for (let k = 0; k < 4; k++) {
    const a = DOOR.rest + doorTurn(n) + (k * Math.PI) / 2
    const along = Math.max(0, Math.min(reach, dx * Math.cos(a) + dy * Math.sin(a)))
    const gap = Math.hypot(dx - along * Math.cos(a), dy - along * Math.sin(a)) - glass
    if (gap < best) { best = gap; which = a }
  }
  return [best, which]
}
const span = (a: number, b: number, every = 1): void => {
  for (let n = a; n <= b; n += every) {
    const q = ballAt(n), dx = q.x - hub[0], dy = q.y - hub[1]
    const [gap] = clear(n)
    console.log(n, 'reach', Math.hypot(dx, dy).toFixed(2), 'bearing', deg(Math.atan2(dy, dx)), '| door', deg(doorTurn(n)), 'step', deg(doorTurn(n) - doorTurn(n - 1)), 'smear', deg(doorSmear(n)), '| clear', gap.toFixed(3), 'torn', wingsTorn(n).slice(0, 4).filter((x) => x >= 0).length)
  }
}
span(at(SLING.from) - 2, at(SLING.in) - 6, 4)
span(at(SLING.in) - 5, at(SLING.out) + 8)
span(at(SLING.out) + 12, at('out'), 6)
let worst = 9, where = 0
for (let n = at(SLING.from); n <= at('out'); n += 0.25) { const [g] = clear(n); if (g < worst) { worst = g; where = n } }
console.log('least clear on any quarter frame', worst.toFixed(3), 'at', where)

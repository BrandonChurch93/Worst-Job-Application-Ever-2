// Scratch probe (never wired): on quarter frames of every flight off the revolving door, where a wing lies in his glass and how deep (balls).
import { at } from '../clock'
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
const marks = take.names.filter((x) => /^(hqStrike|doorCatch|doorFling|doorHurl)(\.\d+)?$/.test(x.name)).sort((a, b) => at(a.name) - at(b.name))
for (let i = 0; i + 1 < marks.length; i++) {
  const a = marks[i]!, b = marks[i + 1]!
  if (/^(hqStrike|doorCatch)/.test(a.name)) continue
  let row = ''
  for (let n = at(a.name); n <= at(b.name); n += 0.25) { const c = clear(n); if (c < -0.01) row += `${(n - at(a.name)).toFixed(2)}:${c.toFixed(2)} ` }
  console.log(a.name, 'to', b.name, at(b.name) - at(a.name), 'frames |', row)
}

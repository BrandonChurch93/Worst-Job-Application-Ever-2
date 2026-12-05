// Scratch probe (never wired): the door's step a frame (degrees) from his blow on the headquarters to the scene's end on the lay in take.json:
// the least, the greatest, the frames it stands or goes back on, and the frames a wing lies inside his glass.
import { at } from '../clock'
import { ballAt } from '../kit/path'
import { doorTurn } from '../kit/table-parts'
import { DOOR } from '../../../table/real/models/corporate/revolving'
import { BALL, holdOf } from '../../../table/layout'
const c = holdOf('corporate.revolving').c
const steps: [number, number][] = []
for (let n = at('hqStrike'); n < at('out') - 1; n++) steps.push([n, ((doorTurn(n + 1) - doorTurn(n)) * 180) / Math.PI])
const still = steps.filter(([, s]) => s < 5)
const inGlass: number[] = []
for (let n = at('hqStrike'); n < at('out'); n++) {
  const b = ballAt(n)
  const d = Math.hypot(b.x - c[0]!, b.y - c[1]!)
  const glass = 0.5 + DOOR.thick / 2 / BALL
  if (d >= DOOR.reach / BALL + glass) continue
  const ang = Math.atan2(b.y - c[1]!, b.x - c[0]!)
  for (let k = 0; k < 4; k++) {
    // The wing's line from the post to its tip: how near his middle lies to it.
    const a = -(DOOR.rest - doorTurn(n) + (k * Math.PI) / 2)
    const along = Math.max(0, Math.min(DOOR.reach / BALL, d * Math.cos(ang - a)))
    const off = Math.hypot(d * Math.cos(ang - a) - along, d * Math.sin(ang - a))
    if (off < glass - 0.03) { inGlass.push(n); break }
  }
}
console.log('least', Math.min(...steps.map((s) => s[1])).toFixed(1), 'greatest', Math.max(...steps.map((s) => s[1])).toFixed(1), '| under 5 degrees on', still.map(([n, s]) => `${n}:${s.toFixed(0)}`).join(' '), '| a wing in his glass on', inGlass.join(' '))

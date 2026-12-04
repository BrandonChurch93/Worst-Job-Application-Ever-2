// Scratch probe (never wired): where he stands by the firehouse's mouth on the hammer's names (the take that lies as take.json), in balls and
// in pixels from the slot the leaf runs in (the page: y grows down the page; the mouth faces down the page).
import { at, has } from '../clock'
import { ballAt } from '../kit/path'
import { BALL, table } from '../../../table/layout'
import { FIREHOUSE_DECK } from '../../../table/real/models/street/firehouse'
const m = table.models.find((x) => x.id === 'street.firehouse')!
console.log('model', JSON.stringify(m))
const front = m.box[1] + m.box[3]
for (const name of ['houseSlam', 'houseThump.1', 'houseThump.3', 'houseKick']) {
  if (!has(name)) continue
  for (let n = at(name) - 2; n <= at(name) + 5; n++) {
    const b = ballAt(n)
    console.log(name, n, 'he', b.x.toFixed(3), b.y.toFixed(3), 'z', (b.z ?? 0).toFixed?.(3), '| his middle below the front wall, pixels', ((b.y - front) * BALL).toFixed(1), '| his far rim inside the wall line, pixels', ((front - (b.y - 0.5)) * BALL).toFixed(1), 'wall', FIREHOUSE_DECK.wall)
  }
}

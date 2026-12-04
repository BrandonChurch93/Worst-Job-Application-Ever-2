// Scratch probe (never wired): the firehouse's leaf round the slam on the take that lies as take.json: its foot's height, its lean, his crown.
import { at } from '../clock'
import { ballAt } from '../kit/path'
import { houseDoor } from '../kit/table-parts'
import { BALL } from '../../../table/layout'
const slam = at('houseSlam')
for (let n = slam - 4; n <= slam + 8; n++) {
  const h = houseDoor(n) as unknown as Record<string, number | undefined>
  const b = ballAt(n)
  console.log(n - slam, 'raise', h.raise?.toFixed(3), 'lean', (h.lean ?? 0).toFixed(1), 'rattle', (h.rattle ?? 0).toFixed(2), '| he', b.x.toFixed(2), b.y.toFixed(2), ((b.z ?? 0) * BALL).toFixed(0))
}

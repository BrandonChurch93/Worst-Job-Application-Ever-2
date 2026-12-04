// PINBALL SCENE, sequence 1: the table as it stands today, drawn from a plain state of the frame. Owner: pin_s01. A STAND-IN for the pinball builder's
// table kit: it calls the old table's own shapes (src/table/draw.ts) and edits none. The new behaviours (the door's free turn, the plate's light, HQ's
// gold, the lamp over the door) are the pinball builder's and are not drawn here; s01/table.ts already says on which frame each is wanted.
import type { DrawList, Shape } from '../../../stage/types'
import { BALL, FLIP, FLIP_REACH, table, floorZ } from '../../../table/layout'
import { fixedShapes, movingShapes } from '../../../table/draw'
import type { Machine } from '../../../table/physics'
import { DOOR } from '../../../table/real/models/corporate/revolving'

export interface TableAt {
  // General lighting of Corporate, the Office and the Street, 0 to 1; the website's own light, 0 to 1.
  levels: [number, number, number]
  website: number
  // The plunger, 0 to 1 drawn.
  pull: number
  // Seconds since a thing of the layout was last struck, by its layout id; absent: long ago.
  since: Record<string, number>
  // Degrees of each flipper, index as table.flippers (25 hanging).
  flippers: number[]
  // The revolving door: radians turned since it stood.
  door: number
}

const DEG = Math.PI / 180
const LONG_AGO = 9
// How thick a flipper is drawn, in px over its floor (as the old table draws it).
const FLIP_HIGH = 44

// THE OLD DOOR TURNED BY THE TAKE'S TRACK. The old model turns its rotor by two quarter turns, each from the seconds since a blow. A door of four wings
// looks the same after every quarter turn, so the turn of the take, taken within one quarter, is handed to the old model as the seconds that give it.
const QUARTER = Math.PI / 2
const quarter = (t: number): number => {
  if (t >= DOOR.turn) return 1
  const u = t / DOOR.turn
  return 1 - (1 - u) * (1 - u) * (1 - u) + 0.035 * Math.sin(u * Math.PI * 3) * (1 - u)
}
const secondsFor = (share: number): number => {
  let lo = 0
  let hi = DOOR.turn
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (quarter(mid) < share) lo = mid; else hi = mid }
  return (lo + hi) / 2
}

export function drawTable(s: TableAt, out: DrawList): void {
  const fake = {
    live: false, taken: 0, mom: false, frenzy: 0, on: {} as Record<string, boolean>, gate: [false, false, false], down: [] as boolean[],
    since: (key: string): number => s.since[key] ?? LONG_AGO,
    flipperAngle: (): number => FLIP.rest,
    balls: [{ mode: 'none' }]
  } as unknown as Machine
  for (const shape of fixedShapes()) out.push(shape)
  for (const shape of movingShapes(fake, [], false, s.levels, s.pull, true, s.website)) {
    if (shape.id.startsWith('flipper.')) {
      const f = table.flippers.find((x) => `flipper.${x.id}` === shape.id)!
      const a = (s.flippers[f.index] ?? FLIP.rest) * DEG
      const dir = f.side === 'left' ? 1 : -1
      const tip = [f.pivot[0] + dir * FLIP_REACH * Math.cos(a), f.pivot[1] + FLIP_REACH * Math.sin(a)]
      const len = Math.hypot(tip[0]! - f.pivot[0], tip[1]! - f.pivot[1])
      const z = floorZ(f.tier) * BALL
      const bar: Shape = { ...shape, x: ((f.pivot[0] + tip[0]!) / 2 - len / 2) * BALL, y: ((f.pivot[1] + tip[1]!) / 2 - (FLIP.radius + FLIP.tip) / 2) * BALL, w: len * BALL, z0: z, z1: z + FLIP_HIGH, rot: Math.atan2(tip[1]! - f.pivot[1], tip[0]! - f.pivot[0]), v: [a] }
      out.push(bar)
      continue
    }
    if (shape.id === 'hold.corporate.revolving') {
      const share = (((s.door / QUARTER) % 1) + 1) % 1
      out.push({ ...shape, v: [shape.v?.[0] ?? 0, secondsFor(share), 0] })
      continue
    }
    out.push(shape)
  }
}

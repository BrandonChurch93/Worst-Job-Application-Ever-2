// PINBALL SCENE, THE LENS KIT (pin_lens). What the lens reads of the take, and under which names. THE TAKE IS THE CLOCK: no frame is typed in a lens file.
// A frame by name is the wiring helper's at(name) (../../clock.ts, which reads take.json); the ball is the pinball builder's ballAt(n) (../path.ts): his
// place in balls as src/table/layout.ts writes places (z is the floor under him: his middle is half a ball higher) and his speed in true balls a second.
import { at } from '../../clock'
import { ballAt as pathBall, type Ball } from '../path'
import { standInBall } from './standin'

export type { Ball }
export interface Take { frameOf(name: string): number; ballAt(n: number): Ball }

// THE ONE TABLE OF NAMES (ruling R4): my word for a place of the take on the left, the take's name on the right (the pinball builder's list 1). When a
// name of the take changes, this table is the one edit.
export const NAMES = {
  // the cuts: each view begins on one and ends on the next
  in: 's01',
  lane: 'shot1.2',
  door: 'shot1.3',
  office: 'shot2.1',
  officeEnd: 'shot2.4',
  officeEdge: 'shot2.5',
  firehouse: 'shot3.1',
  streetLeft: 'shot3.2',
  turn: 'shot3.3',
  wire: 'shot4.1',
  coil: 'shot4.2',
  street: 'shot4.3',
  dark: 'shot4.4',
  shoulder: 'shot4.5',
  flight: 'shot5.2',
  carpet: 'shot5.4',
  jackpot: 'windowFirst',
  tube: 'shot5.6',
  out: 'out',
  // the events a view moves on
  cupCatch: 'cupCatch',
  lampPlate: 'lampPlate',
  lampStreet: 'lampStreet',
  lampCorporate: 'lampCorporate',
  launch: 'launch',
  arc: 'arc',
  sling1: 'sling1',
  doorStrike: 'doorStrike',
  doorThrow: 'doorThrow',
  tipTouch: 'tipTouch',
  storm: 'stormStart',
  slam: 'houseSlam',
  thump1: 'houseThump.1',
  thump2: 'houseThump.2',
  kick: 'houseKick',
  try3Land: 'try3Land',
  signHit: 'signHit',
  click3: 'click3',
  smash: 'coilSmash',
  dive: 'shot5.3',
  hqStrike: 'hqStrike'
} as const
export type Name = keyof typeof NAMES

// The take the lens reads. Where the path is not yet built (it then answers with its last place, st 'end') the ball is a STAND-IN of the same shape
// (./standin.ts), laid through the table's places on the take's own names, so every view has a ball to look at. No frame is typed there either.
export const take: Take = {
  frameOf: at,
  ballAt(n: number): Ball {
    const b = pathBall(n)
    return b.st === 'end' ? standInBall(n) : b
  }
}

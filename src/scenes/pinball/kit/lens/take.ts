// PINBALL SCENE, THE LENS KIT (pin_lens). What the lens reads of the take, and under which names. THE TAKE IS THE CLOCK: no frame is typed in a lens file.
// A frame by name is the wiring helper's at(name) (../../clock.ts, which reads take.json); the ball is the pinball builder's ballAt(n) (../path.ts): his
// place in balls as src/table/layout.ts writes places (z is the floor under him: his middle is half a ball higher) and his speed in true balls a second.
import { at, has } from '../../clock'
import { ballAt as pathBall, type Ball } from '../path'
import { standInBall } from './standin'

export type { Ball }
export interface Take { frameOf(name: string): number; ballAt(n: number): Ball }

// THE ONE TABLE OF NAMES (ruling R4): my word for a place of the take on the left, the take's names on the right. When a name of the take changes,
// this table is the one edit.
// EVERY NAME IS ASKED BEFORE IT IS READ (order 698): the right side is a row of the take's names divided by '|', and the first one the take HAS
// answers; NAMES holds that one name, so a cell that reads a frame by the clock's own at(NAMES.x) reads a name the take has. A cut whose name has
// left the take falls on the next cut after it (its view then holds no frame), an event on the event or border beside it; every row ends on a
// border of the scene (s01 to s05, out), which the take always has. So a name that leaves the take (the wire ride and the coil by T87, the slowed
// film by T88) moves a view or empties it and never stops the page.
// the first name of a row that the take has (asked once, as this file is read: the take is one file and does not change under a page)
const first = (row: string): string => row.split('|').find((name) => has(name)) ?? 'out'
export const NAMES = {
  // the cuts: each view begins on one and ends on the next
  in: first('s01'),
  lane: first('shot1.2|shot1.3|s02'),
  door: first('shot1.3|s02'),
  office: first('shot2.1|s02'),
  triple: first('tripleKick|s03'),
  house: first('houseMouth|shot3.1|houseKick|s04'),
  kick: first('houseKick|s04'),
  // (the way of T87 has no cut from the firehouse's kick to shot4.4: where shot4.1 is gone the low view runs on to shot4.4 and views 11 to 13 hold no frame)
  wire: first('shot4.1|shot4.4|shot4.5|s05'),
  coil: first('shot4.2|shot4.3|shot4.4|shot4.5|s05'),
  street: first('shot4.3|shot4.4|shot4.5|s05'),
  dark: first('shot4.4|shot4.5|s05'),
  shoulder: first('shot4.5|s05'),
  // span 5 has two cuts, its border and the pipe (shot5.4 is a mark and no cut)
  flight: first('s05'),
  tube: first('shot5.6|out'),
  out: first('out'),
  // the events a view moves on
  cupCatch: first('cupCatch|s01'),
  lampPlate: first('lampPlate|cupCatch|s01'),
  lampStreet: first('lampStreet|lampPlate|cupCatch|s01'),
  lampCorporate: first('lampCorporate|lampStreet|lampPlate|cupCatch|s01'),
  launch: first('launch|shot1.2|shot1.3|s02'),
  arc: first('arc|shot1.3|s02'),
  sling1: first('sling1|shot1.3|s02'),
  doorStrike: first('doorStrike|sling1|shot1.3|s02'),
  doorTurn3: first('doorTurn3|doorThrow|shot2.1|s02'),
  doorThrow: first('doorThrow|shot2.1|s02'),
  tipTouch: first('tipTouch|shot2.1|s02'),
  storm: first('stormStart|tripleKick|s03'),
  streetLand: first('streetLand|houseSlam|s03'),
  slam: first('houseSlam|s03'),
  leaf: first('houseLeaf|houseSlam|s03'),
  thump1: first('houseThump.1|houseSlam|s03'),
  thump2: first('houseThump.2|houseThump.1|houseSlam|s03'),
  // (the hammer's last blow, rulings T127 y and bb. A take without the hammer has no such blow: the name then falls on the scene's end, where the
  // firehouse's view holds no frame, and by that the view knows which of its two ways of blows the take asks)
  thump3: first('houseThump.3|out'),
  blow3: first('houseOut|houseKick|s04'),
  try3Land: first('try3Land|click1|shot4.1|s04'),
  click1: first('click1|shot4.1|s04'),
  signHit: first('signHit|shot4.4|shot4.5|s05'),
  click3: first('click3|s05'),
  smash: first('rampOn|s05'),
  dive: first('arcTop|shot5.4|hqStrike|shot5.6|out'),
  carpet: first('shot5.4|hqStrike|shot5.6|out'),
  jackpot: first('windowFirst|shot5.6|out'),
  hqStrike: first('hqStrike|shot5.6|out')
}
export type Name = keyof typeof NAMES

// The take the lens reads. Where the path is not yet built (it then answers with its last place, st 'end') the ball is a STAND-IN of the same shape
// (./standin.ts), laid through the table's places on the take's own names, so every view has a ball to look at. No frame is typed there either.
// The frame of a row of names: the first of them the take has; a row none of which it has answers with the scene's last border, so nothing stops.
export const frameOf = (row: string): number => {
  const name = first(row)
  return has(name) ? at(name) : 0
}
export const take: Take = {
  frameOf,
  ballAt(n: number): Ball {
    const b = pathBall(n)
    return b.st === 'end' ? standInBall(n) : b
  }
}

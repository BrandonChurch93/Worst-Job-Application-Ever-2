// PINBALL SCENE, THE LENS KIT (pin_lens). What the lens reads of the take, and under which names. THE TAKE IS THE CLOCK: no frame is typed in a lens file.
// A frame by name is the wiring helper's at(name) (../../clock.ts, which reads take.json); the ball is the pinball builder's ballAt(n) (../path.ts): his
// place in balls as src/table/layout.ts writes places (z is the floor under him: his middle is half a ball higher) and his speed in true balls a second.
import { at, has } from '../../clock'
import { ballAt as pathBall, timeAt, type Ball } from '../path'
import * as PATH from '../path'
import * as SWITCHES from '../../switches'
import { standInBall } from './standin'

export type { Ball }
// (timeOf: the table's own time on a frame, in seconds, where the take has a clock of its own; a take without one has no stands)
export interface Take { frameOf(name: string): number; ballAt(n: number): Ball; timeOf?(n: number): number }

// THE ONE TABLE OF NAMES (ruling R4): my word for a place of the take on the left, the take's names on the right. When a name of the take changes,
// this table is the one edit.
// EVERY NAME IS ASKED BEFORE IT IS READ (order 698): the right side is a row of the take's names divided by '|', and the first one the take HAS
// answers; NAMES holds that one name, so a cell that reads a frame by the clock's own at(NAMES.x) reads a name the take has. A cut whose name has
// left the take falls on the next cut after it (its view then holds no frame), an event on the event or border beside it; every row ends on a
// border of the scene (s01 to s05, out), which the take always has. So a name that leaves the take (the wire ride and the coil by T87, the slowed
// film by T88) moves a view or empties it and never stops the page.
// the first name of a row that the take has (asked once, as this file is read: the take is one file and does not change under a page)
// A NAME THE TAKE HAS RETIRED IS PASSED OVER: a take may keep a name it uses no more on the scene's end, with the kind
// `retired`, so that has() still answers yes for it. Such a name is no place of the take: a row goes on to its next name, as if the take had
// it no more. The retired names are read off the path's own list of kinds (a path without that list has none).
const RETIRED: ReadonlySet<string> = new Set(((PATH as unknown as { namesOf?: (kind: string) => { name: string }[] }).namesOf?.('retired') ?? []).map((x) => x.name))
// (a name the take has and has not retired: what a row above asks of each of its names)
export const lives = (name: string): boolean => has(name) && !RETIRED.has(name)
const first = (row: string): string => row.split('|').find(lives) ?? 'out'
export const NAMES = {
  // the cuts: each view begins on one and ends on the next
  in: first('s01'),
  lane: first('shot1.2|shot1.3|s02'),
  door: first('shot1.3|s02'),
  office: first('shot2.1|s02'),
  triple: first('tripleKick|s03'),
  // (a take that has retired the firehouse's mouth has no firehouse: its view then holds no frame, and the Street's view runs on to the border)
  house: RETIRED.has('houseMouth') ? first('houseKick|s04') : first('houseMouth|shot3.1|houseKick|s04'),
  kick: first('houseKick|s04'),
  // (the way of T87 has no cut from the firehouse's kick to shot4.4: where shot4.1 is gone the low view runs on to shot4.4 and views 11 to 13 hold no frame)
  wire: first('shot4.1|shot4.4|shot4.5|s05'),
  coil: first('shot4.2|shot4.3|shot4.4|shot4.5|s05'),
  street: first('shot4.3|shot4.4|shot4.5|s05'),
  dark: first('shot4.4|shot4.5|s05'),
  shoulder: first('shot4.5|s05'),
  // span 5 has two cuts, its border and the pipe (shot5.4 is a mark and no cut)
  // (the border the late views begin on)
  lateIn: first('s04|s05'),
  flight: first('s05'),
  tube: first('shot5.6|out'),
  out: first('out'),
  // the events a view moves on
  cupCatch: first('cupCatch|s01'),
  lampPlate: first('lampPlate|cupCatch|s01'),
  lampStreet: first('lampStreet|lampPlate|cupCatch|s01'),
  lampCorporate: first('lampCorporate|lampStreet|lampPlate|cupCatch|s01'),
  launch: first('launch|shot1.2|shot1.3|s02'),
  // (the blow that sends him up the lane; a take without the name answers with the launch itself)
  plungerBlow: first('plungerBlow|launch|shot1.2|shot1.3|s02'),
  arc: first('arc|shot1.3|s02'),
  // (the lamps he knocks on his way up the lane; a take without one answers with the scene's end, which lies after the lane, so it is not read)
  laneKnock1: first('laneKnock.1|out'),
  laneKnock2: first('laneKnock.2|out'),
  laneKnock3: first('laneKnock.3|out'),
  laneKnock4: first('laneKnock.4|out'),
  // BACK TO START (ruling T130 bd 1; a scratch take's names): the two cuts that leap time in the open lane, and the cut back into the door's view.
  // A take without them answers with the Office's cut, so the three views between hold no frame and the door's view runs on as before
  leap1: first('leap.1|shot2.1|s02'),
  leap2: first('leap.2|shot2.1|s02'),
  door2: first('laneOut.2|shot2.1|s02'),
  // (its events; a take without one answers with the scene's end, which no view of the lane or the door reaches)
  doorBack: first('doorBack|out'),
  laneMouth: first('laneMouth|out'),
  cupCatch2: first('cupCatch.2|plungerBlow.2|launch.2|out'),
  plungerBlow2: first('plungerBlow.2|launch.2|out'),
  sling12: first('sling1.2|out'),
  doorStrike2: first('doorStrike.2|out'),
  // THE STREET THAT FIRES AT HIM (ruling T131 hw; a scratch take's names): the right slingshot's crack by its own name, his blow on the police's
  // wall with the steel ball's start, the last blow on the top wall before he falls to the bats, and the meeting. A take without one answers
  // with the scene's end, which no view of the Street reaches
  slingCrack: first('slingCrack|out'),
  policeHit: first('policeHit.0|out'),
  steelOut: first('steelOut.1|out'),
  wallTop2: first('wallTop.2|out'),
  steelHit: first('steelHit.1|out'),
  // (the post under the police's sign that he strikes after his blow on the wall, and the two kicks he takes between the signs and the
  // slingshots; a take without them puts them at its end)
  wallTop1: first('wallTop.1|s02'),
  signPost: first('signPost|out'),
  signKick: first('signKick|out'),
  signKick2: first('signKick.2|out'),
  // (the slingshot's blow that ends the bats' picture; a take without it puts it at its end)
  slingHazard: first('slingHazard|out'),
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
  // (the first time the hammer drives him onto the sill; a take without it answers with the scene's end, as above)
  sill: first('sillBounce.1|out'),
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
// THE STREET FIRES: does the take lay his blow on the police's wall, the steel ball's start and the meeting (it names all five)?
export const STREET_FIRES: boolean = has('slingCrack') && has('policeHit.0') && has('steelOut.1') && has('wallTop.2') && has('steelHit.1')
export const STREET_POST: boolean = STREET_FIRES && has('signPost') && has('signKick') && has('signKick.2')
// does the take name the last two blows of the bats' picture, the click on the bat and the slingshot's blow after it?
export const STREET_LAST_BLOWS: boolean = STREET_FIRES && has('click1') && has('slingHazard')
// BACK TO START: does the take send him back to the cup and up the lane a second time (it names both leaps and the lane's second end)?
export const BACK_TO_START: boolean = has('leap.1') && has('leap.2') && has('laneOut.2') && has('doorBack') && has('laneMouth') && has('plungerBlow.2') && has('doorStrike.2')
// The cut back into the door's view on his second go. A CUT THAT CHANGES THE PLACE FALLS ON A SEEN BLOW (ruling T131 bu 3): where the take
// names the slingshot's blow of the second go, the lane's ride goes on past the lane's end and the door's view begins on the first film
// picture after that blow, if the door's own blow still lies after it. Else, as before: the lane's second end, or the film picture before it
// where that name stands on an odd frame (the film shows the even ones). A take without the names answers with the name's frame.
export const door2Cut = (take: Take): number => {
  const f = take.frameOf(NAMES.door2)
  if (!BACK_TO_START) return f
  if (has('sling1.2')) {
    const cut = afterBlow(take, take.frameOf(NAMES.sling12))
    if (cut > f && cut < take.frameOf(NAMES.doorStrike2)) return cut
  }
  return f % 2 !== 0 ? f - 1 : f
}
// The same take as HIS SECOND GO reads it: the door's cut, the slingshot and the door's blow answer with their second names, every other name
// and his path as they are. So a view built on the first go's names serves the second go with no word changed in it.
export const secondGo = (base: Take): Take => ({
  ...base,
  frameOf: (name: string): number =>
    base.frameOf(name === NAMES.door ? NAMES.door2 : name === NAMES.sling1 && has('sling1.2') ? NAMES.sling12 : name === NAMES.doorStrike ? NAMES.doorStrike2 : name)
})
export const take: Take = {
  frameOf,
  timeOf: timeAt,
  ballAt(n: number): Ball {
    const b = pathBall(n)
    return b.st === 'end' ? standInBall(n) : b
  }
}

// A BLOW'S STAND (ruling T128 l): the take may hold the table's time still on a blow, for the blow's own frame and a few more. The first frame
// AFTER such a stand is the first whole frame on which the table's time has gone on from the blow's; where the take holds no stand on that
// frame (the time has gone on by the very next one), or has no clock of its own, the answer is the frame itself. Read from the take's clock,
// no frame typed and no memory kept.
export const afterStand = (take: Take, frame: number): number => {
  if (!take.timeOf) return frame
  const t = take.timeOf(frame), end = take.frameOf(NAMES.out)
  let n = frame
  while (n < end && take.timeOf(n + 1) <= t + 1e-9) n++
  return n > frame ? n + 1 : frame
}
// NO CUT ON A BLOW'S FRAME (rulings T128 l, T127 bm): a cut that is named on a blow falls, behind its switch, on the first FILM PICTURE after
// the blow's stand. The film shows every second frame of the scene, the even ones; so that is the first even frame after the stand's last
// frame (after the blow's own frame where the take holds no stand on it). A blow that lies on the odd frame between is thereby still seen
// in the view that holds the stand.
export const afterBlow = (take: Take, frame: number): number => {
  const next = Math.max(afterStand(take, frame), frame + 1)
  return next % 2 === 0 ? next : next + 1
}
const on = (name: string): boolean => (SWITCHES as unknown as Record<string, unknown>)[name] === true
// THE KICK'S CUT (ruling T127 bb of 1:44 PM), its own switch `kickCutAfterStand`: OFF unless the scene's switches say `kickCutAfterStand = true`
// (the line in ../../switches.ts is the wiring helper's). Off: the firehouse's view ends and the low view begins on the kick's own frame, as
// before. On: the firehouse's near view holds through the kick's stand and the cut falls on the first film picture after it, when he is leaving.
export const KICK_CUT_AFTER_STAND: boolean = on('kickCutAfterStand')
// The frame on which the view from the kick begins (the firehouse's view ends on the frame before it).
// THE KICK'S CUT ONE PICTURE LATER (ruling T131 l 1), its own switch `kickCutLater`, off the same way and read only with the switch above: on,
// the cut falls on the SECOND film picture after the kick's stand, so the first one still shows him leaving in the firehouse's near view.
export const KICK_CUT_LATER: boolean = on('kickCutLater')
const KICK_CUT = { later: 2 }
// (a take without the kick has no blow there: the kick's row has then fallen to a border, and the cut falls on that border with no stand)
export const KICK_NAMED: boolean = NAMES.kick === 'houseKick'
export const kickCut = (take: Take): number =>
  KICK_CUT_AFTER_STAND && KICK_NAMED ? afterBlow(take, take.frameOf(NAMES.kick)) + (KICK_CUT_LATER ? KICK_CUT.later : 0) : take.frameOf(NAMES.kick)
// THE TRIPLE KICK'S CUT (ruling T127 bm), its own switch `tripleCutAfterBlow`, off the same way: on, the cups' view holds the triple kick's own
// frame and the view of the second fall begins on the first film picture after it.
export const TRIPLE_CUT_AFTER_BLOW: boolean = on('tripleCutAfterBlow')
export const tripleCut = (take: Take): number => (TRIPLE_CUT_AFTER_BLOW ? afterBlow(take, take.frameOf(NAMES.triple)) : take.frameOf(NAMES.triple))
// A CUT OF THE LATE VIEWS NEVER FALLS BEFORE THEIR SEQUENCE BEGINS: where the take names such a cut before the border the late views begin
// on, the cut falls on that border, so that every view before it ends there and no view begins after its own end. The names in the table
// above are left as the take has them; a take that names these cuts on or after the border reads as before.
const LATE_CUTS: ReadonlySet<string> = new Set(['wire', 'coil', 'street', 'dark', 'shoulder'])
export const lateCut = (take: Take, name: Name): number | null =>
  LATE_CUTS.has(name) ? Math.max(take.frameOf(NAMES[name]), take.frameOf(NAMES.lateIn)) : null
// THE FIREHOUSE'S CUT (ruling T130 v 2), its own switch `houseCutEarly`, off the same way. The mouth's name may stand one frame before the slam,
// and the film shows every second frame: the cut then lands on the slam's own picture. On, and where the take names the mouth, the firehouse's
// view begins a few frames sooner, on an even frame, so that it stands on two film pictures with him coming at the doorway before the slam;
// never sooner than two frames after the view before it began.
export const HOUSE_CUT_EARLY: boolean = on('houseCutEarly')
const HOUSE_CUT = { sooner: 3 }
export const houseCut = (take: Take): number => {
  const mouth = take.frameOf(NAMES.house)
  if (!HOUSE_CUT_EARLY || NAMES.house !== 'houseMouth') return mouth
  const f = mouth - HOUSE_CUT.sooner
  return Math.min(mouth, Math.max(f % 2 === 0 ? f : f - 1, tripleCut(take) + 2))
}
